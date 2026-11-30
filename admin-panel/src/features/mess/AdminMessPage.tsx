import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AxiosError } from 'axios';
import { Link, useLocation } from 'react-router-dom';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Filter,
  Pencil,
  Plus,
  ReceiptText,
  Search,
  Utensils,
} from 'lucide-react';
import { SortByOption, SortBySelect } from '../../components/ui/SortBySelect';
import { TablePagination } from '../../components/ui/TablePagination';
import { LoadingIndicator } from '../../components/ui/LoadingIndicator';
import { apiClient } from '../../lib/api';
import { useAuth } from '../../lib/auth-context';
import { Property } from '../../types';

type MealCategory = 'BREAKFAST' | 'LUNCH' | 'SNACKS' | 'DINNER';
type DietaryType = 'VEG' | 'NON_VEG' | 'EGGETARIAN';
type MessSort = 'A_TO_Z' | 'Z_TO_A' | 'NEWEST' | 'OLDEST';

interface MessFacility {
  id: number;
  propertyId: string;
  propertyName: string;
  propertyType: string;
  name: string;
  isDefault: boolean;
  capacity: number | null;
  createdAt: string;
}

interface MealItem {
  id: number;
  name: string;
  category: MealCategory;
  dietaryType: DietaryType;
  ingredients: string | null;
  createdAt: string;
}

interface MenuItem {
  id: number;
  mealCategory: MealCategory;
  mealItem: MealItem;
}

interface MenuResponse {
  messId: number;
  scheduledDate: string;
  items: MenuItem[];
}

interface MessExpense {
  id: number;
  messId: number;
  expenseDate: string;
  description: string;
  amount: string | number;
  createdAt: string;
  updatedAt: string;
}

interface MealForm {
  name: string;
  category: MealCategory;
  dietaryType: DietaryType;
  ingredients: string;
}

interface ExpenseForm {
  expenseDate: string;
  description: string;
  amount: string;
}

const categories: MealCategory[] = ['BREAKFAST', 'LUNCH', 'SNACKS', 'DINNER'];
const hostelTypes = ['HOSTEL_BOYS', 'HOSTEL_GIRLS', 'HOSTEL_COED'];
const dietaryTypes: DietaryType[] = ['VEG', 'NON_VEG', 'EGGETARIAN'];
const sortOptions: SortByOption<MessSort>[] = [
  { value: 'A_TO_Z', label: 'A to Z' },
  { value: 'Z_TO_A', label: 'Z to A' },
  { value: 'NEWEST', label: 'Newest first' },
  { value: 'OLDEST', label: 'Oldest first' },
];
const expensePageSize = 10;
const inputClass = 'w-full border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900';
const emptyMealForm: MealForm = {
  name: '',
  category: 'BREAKFAST',
  dietaryType: 'VEG',
  ingredients: '',
};

function getErrorMessage(error: unknown) {
  const axiosError = error as AxiosError<{ error?: { message?: string } }>;
  return axiosError.response?.data?.error?.message || axiosError.message || 'Mess management request failed.';
}

function localDateString(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function startOfWeek(date: Date) {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return localDateString(monday);
}

function datesForWeek(weekStart: string) {
  const firstDay = new Date(`${weekStart}T00:00:00`);
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(firstDay);
    date.setDate(firstDay.getDate() + index);
    return localDateString(date);
  });
}

function shiftMonth(month: string, delta: number) {
  const [year, value] = month.split('-').map(Number);
  const date = new Date(year, value - 1 + delta, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function currentMonthString() {
  return localDateString(new Date()).slice(0, 7);
}

function monthLabel(month: string) {
  return new Date(`${month}-01T00:00:00`).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });
}

function formatDate(value: string) {
  return new Date(`${value.slice(0, 10)}T00:00:00`).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

function sortProperties(properties: Property[], order: MessSort) {
  return [...properties].sort((a, b) => {
    if (order === 'A_TO_Z') return a.name.localeCompare(b.name);
    if (order === 'Z_TO_A') return b.name.localeCompare(a.name);
    return order === 'NEWEST'
      ? b.createdAt.localeCompare(a.createdAt)
      : a.createdAt.localeCompare(b.createdAt);
  });
}

function sortExpenses(expenses: MessExpense[], order: MessSort) {
  return [...expenses].sort((a, b) => {
    if (order === 'A_TO_Z') return a.description.localeCompare(b.description);
    if (order === 'Z_TO_A') return b.description.localeCompare(a.description);
    return order === 'NEWEST'
      ? b.expenseDate.localeCompare(a.expenseDate) || b.id - a.id
      : a.expenseDate.localeCompare(b.expenseDate) || a.id - b.id;
  });
}

export const AdminMessPage: React.FC = () => {
  const { properties, selectedPropertyId, user } = useAuth();
  const location = useLocation();
  const isExpensesPage = location.pathname.endsWith('/expenses');
  const [facilities, setFacilities] = useState<MessFacility[]>([]);
  const [meals, setMeals] = useState<MealItem[]>([]);
  const [selectedPropertyTab, setSelectedPropertyTab] = useState('');
  const [propertySearch, setPropertySearch] = useState('');
  const [propertySort, setPropertySort] = useState<MessSort>('A_TO_Z');
  const [expenseSearch, setExpenseSearch] = useState('');
  const [expenseSort, setExpenseSort] = useState<MessSort>('NEWEST');
  const [expensePage, setExpensePage] = useState(1);
  const [previousExpensePage, setPreviousExpensePage] = useState(1);
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
  const [menusByDate, setMenusByDate] = useState<Record<string, number[]>>({});
  const [menuSnapshotsByDate, setMenuSnapshotsByDate] = useState<Record<string, MenuItem[]>>({});
  const [selectedMonth, setSelectedMonth] = useState(currentMonthString);
  const [currentMonthExpenses, setCurrentMonthExpenses] = useState<MessExpense[]>([]);
  const [previousMonthExpenses, setPreviousMonthExpenses] = useState<MessExpense[]>([]);
  const [expenseForm, setExpenseForm] = useState<ExpenseForm>({
    expenseDate: localDateString(new Date()),
    description: '',
    amount: '',
  });
  const [editingExpenseId, setEditingExpenseId] = useState<number | null>(null);
  const [mealForm, setMealForm] = useState<MealForm>(emptyMealForm);
  const [editingMealId, setEditingMealId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [menusLoading, setMenusLoading] = useState(false);
  const [expensesLoading, setExpensesLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const eligibleProperties = useMemo(
    () => properties.filter((property) => hostelTypes.includes(property.type) && property.hasMessFee),
    [properties],
  );
  const filteredProperties = useMemo(() => {
    const searchTerm = propertySearch.trim().toLocaleLowerCase();
    return sortProperties(
      eligibleProperties.filter((property) =>
        !searchTerm || `${property.name} ${property.code}`.toLocaleLowerCase().includes(searchTerm),
      ),
      propertySort,
    );
  }, [eligibleProperties, propertySearch, propertySort]);
  const scopedPropertyId = selectedPropertyId && selectedPropertyId !== 'ALL'
    ? selectedPropertyId
    : '';
  const selectedTabPropertyId = scopedPropertyId || selectedPropertyTab;
  const activeProperty = properties.find((property) => property.id === selectedTabPropertyId);
  const activeFacility = facilities.find((facility) => facility.propertyId === selectedTabPropertyId) || null;
  const weekDates = useMemo(() => datesForWeek(weekStart), [weekStart]);
  const previousMonth = useMemo(() => shiftMonth(selectedMonth, -1), [selectedMonth]);
  const visibleMonthExpenses = useMemo(() => {
    const searchTerm = expenseSearch.trim().toLocaleLowerCase();
    return sortExpenses(
      currentMonthExpenses.filter((expense) =>
        !searchTerm ||
        `${expense.description} ${expense.expenseDate}`.toLocaleLowerCase().includes(searchTerm),
      ),
      expenseSort,
    );
  }, [currentMonthExpenses, expenseSearch, expenseSort]);
  const visiblePreviousMonthExpenses = useMemo(() => {
    const searchTerm = expenseSearch.trim().toLocaleLowerCase();
    return sortExpenses(
      previousMonthExpenses.filter((expense) =>
        !searchTerm ||
        `${expense.description} ${expense.expenseDate}`.toLocaleLowerCase().includes(searchTerm),
      ),
      expenseSort,
    );
  }, [previousMonthExpenses, expenseSearch, expenseSort]);
  const expensePageCount = Math.max(1, Math.ceil(visibleMonthExpenses.length / expensePageSize));
  const currentExpensePage = Math.min(expensePage, expensePageCount);
  const visibleExpensePageItems = visibleMonthExpenses.slice(
    (currentExpensePage - 1) * expensePageSize,
    currentExpensePage * expensePageSize,
  );
  const previousExpensePageCount = Math.max(1, Math.ceil(visiblePreviousMonthExpenses.length / expensePageSize));
  const currentPreviousExpensePage = Math.min(previousExpensePage, previousExpensePageCount);
  const visiblePreviousExpensePageItems = visiblePreviousMonthExpenses.slice(
    (currentPreviousExpensePage - 1) * expensePageSize,
    currentPreviousExpensePage * expensePageSize,
  );
  const groupedMeals = useMemo(
    () => categories.map((category) => ({
      category,
      meals: meals.filter((meal) => meal.category === category),
    })),
    [meals],
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      const params = scopedPropertyId ? { propertyId: scopedPropertyId } : undefined;
      const [facilityResponse, mealResponse] = await Promise.all([
        apiClient.get<MessFacility[]>('/mess/facilities', { params }),
        apiClient.get<MealItem[]>('/mess/meals'),
      ]);
      setFacilities(facilityResponse.data);
      setMeals(mealResponse.data);
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [scopedPropertyId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    if (!scopedPropertyId && !filteredProperties.some((property) => property.id === selectedPropertyTab)) {
      setSelectedPropertyTab(filteredProperties[0]?.id || '');
    }
  }, [filteredProperties, scopedPropertyId, selectedPropertyTab]);

  useEffect(() => {
    if (!activeFacility) {
      setMenusByDate({});
      setMenuSnapshotsByDate({});
      return;
    }
    let active = true;
    setMenusLoading(true);
    setErrorMessage('');
    Promise.all(
      weekDates.map(async (date) => {
        const { data } = await apiClient.get<MenuResponse>(
          `/mess/${activeFacility.id}/menu`,
          { params: { date } },
        );
        return [date, data.items] as const;
      }),
    )
      .then((entries) => {
        if (active) {
          setMenusByDate(Object.fromEntries(entries.map(([date, items]) => [
            date,
            items.map((item) => item.mealItem.id),
          ])));
          setMenuSnapshotsByDate(Object.fromEntries(entries));
        }
      })
      .catch((error: unknown) => {
        if (active) setErrorMessage(getErrorMessage(error));
      })
      .finally(() => {
        if (active) setMenusLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeFacility, weekDates]);

  const loadExpenses = useCallback(async () => {
    if (!activeFacility) {
      setCurrentMonthExpenses([]);
      setPreviousMonthExpenses([]);
      setExpensesLoading(false);
      return;
    }
    setExpensesLoading(true);
    setErrorMessage('');
    try {
      const [currentResponse, previousResponse] = await Promise.all([
        apiClient.get<MessExpense[]>(`/mess/${activeFacility.id}/expenses`, {
          params: { month: selectedMonth },
        }),
        apiClient.get<MessExpense[]>(`/mess/${activeFacility.id}/expenses`, {
          params: { month: previousMonth },
        }),
      ]);
      setCurrentMonthExpenses(currentResponse.data);
      setPreviousMonthExpenses(previousResponse.data);
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setExpensesLoading(false);
    }
  }, [activeFacility, previousMonth, selectedMonth]);

  useEffect(() => {
    if (isExpensesPage) void loadExpenses();
  }, [isExpensesPage, loadExpenses]);

  useEffect(() => {
    setExpensePage(1);
    setPreviousExpensePage(1);
  }, [expenseSearch, expenseSort, selectedMonth, selectedTabPropertyId]);

  const createMess = async () => {
    if (!selectedTabPropertyId || !activeProperty) return;
    setSaving(true);
    setErrorMessage('');
    setSuccessMessage('');
    try {
      const { data } = await apiClient.post<MessFacility>('/mess/facilities', {
        propertyId: selectedTabPropertyId,
        name: 'Main Mess',
      });
      setFacilities((current) => [...current, data]);
      setSuccessMessage(`Mess created for ${activeProperty.name}.`);
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const saveMenu = async (event: React.FormEvent<HTMLFormElement>, date: string) => {
    event.preventDefault();
    if (!activeFacility) return;
    setSaving(true);
    setErrorMessage('');
    setSuccessMessage('');
    try {
      const { data } = await apiClient.post<MenuResponse>(`/mess/${activeFacility.id}/menu`, {
        scheduledDate: date,
        mealItemIds: menusByDate[date] || [],
      });
      setMenusByDate((current) => ({
        ...current,
        [date]: data.items.map((item) => item.mealItem.id),
      }));
      setMenuSnapshotsByDate((current) => ({ ...current, [date]: data.items }));
      setSuccessMessage(`Menu saved for ${formatDate(date)}.`);
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const saveMeal = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setErrorMessage('');
    setSuccessMessage('');
    const payload = {
      ...mealForm,
      name: mealForm.name.trim(),
      ingredients: mealForm.ingredients.trim() || null,
    };
    try {
      const { data } = editingMealId
        ? await apiClient.put<MealItem>(`/mess/meals/${editingMealId}`, payload)
        : await apiClient.post<MealItem>('/mess/meals', payload);
      setMeals((current) => [
        ...current.filter((meal) => meal.id !== data.id),
        data,
      ].sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name)));
      setMealForm(emptyMealForm);
      setEditingMealId(null);
      setSuccessMessage(editingMealId ? 'Meal item updated.' : 'Meal item created.');
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const saveExpense = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!activeFacility) return;
    setSaving(true);
    setErrorMessage('');
    setSuccessMessage('');
    try {
      const payload = {
        expenseDate: expenseForm.expenseDate,
        description: expenseForm.description.trim(),
        amount: expenseForm.amount,
      };
      if (editingExpenseId) {
        await apiClient.put(
          `/mess/${activeFacility.id}/expenses/${editingExpenseId}`,
          payload,
          { params: { month: selectedMonth } },
        );
      } else {
        await apiClient.post(`/mess/${activeFacility.id}/expenses`, payload, {
          params: { month: selectedMonth },
        });
      }
      setExpenseForm({ expenseDate: `${selectedMonth}-01`, description: '', amount: '' });
      setEditingExpenseId(null);
      setSuccessMessage(editingExpenseId ? 'Expense updated.' : 'Expense recorded.');
      await loadExpenses();
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const startEditingExpense = (expense: MessExpense, month: string) => {
    setSelectedMonth(month);
    setEditingExpenseId(expense.id);
    setExpenseForm({
      expenseDate: expense.expenseDate,
      description: expense.description,
      amount: String(expense.amount),
    });
  };

  if (user?.role !== 'ADMIN') {
    return <p role="alert" className="border border-red-300 bg-red-50 p-4 text-sm text-red-800">Only admins can manage mess menus and expenses.</p>;
  }

  const isAllProperties = selectedPropertyId === 'ALL';
  const selectedWeekEnd = weekDates[6];
  const selectedMonthTotal = currentMonthExpenses.reduce((total, expense) => total + Number(expense.amount), 0);
  const previousMonthTotal = previousMonthExpenses.reduce((total, expense) => total + Number(expense.amount), 0);

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <p className="text-xs font-mono text-slate-500">HOSTEL OPERATIONS</p>
          <h1 className="mt-1 flex items-center gap-2 text-xl font-bold uppercase tracking-wide">
            {isExpensesPage ? <ReceiptText className="h-5 w-5" /> : <Utensils className="h-5 w-5" />}
            {isExpensesPage ? 'Record expenses' : 'Mess management'}
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            {isExpensesPage
              ? 'Record, review, and edit monthly mess expenses.'
              : 'View the weekly mess menu and edit upcoming days.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!isExpensesPage && activeProperty?.hasMessFee && !activeFacility && (
            <button
              type="button"
              onClick={() => void createMess()}
              disabled={saving}
              className="inline-flex items-center gap-2 bg-blue-700 px-3 py-2 text-xs font-bold uppercase text-white disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" /> Create mess
            </button>
          )}
          <nav className="flex border border-slate-300 dark:border-slate-700" aria-label="Mess pages">
            <Link
              to="/admin/mess"
              aria-current={!isExpensesPage ? 'page' : undefined}
              className={`px-3 py-2 text-xs font-bold ${!isExpensesPage ? 'bg-slate-900 text-white dark:bg-blue-600' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}
            >
              Weekly menu
            </Link>
            <Link
              to="/admin/mess/expenses"
              aria-current={isExpensesPage ? 'page' : undefined}
              className={`border-l border-slate-300 px-3 py-2 text-xs font-bold dark:border-slate-700 ${isExpensesPage ? 'bg-slate-900 text-white dark:bg-blue-600' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}
            >
              Record expenses
            </Link>
          </nav>
        </div>
      </header>

      {errorMessage && <div role="alert" className="border border-red-300 bg-red-50 p-3 text-sm text-red-800">{errorMessage}</div>}
      {successMessage && <div role="status" className="border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-800">{successMessage}</div>}

      <div className="flex flex-nowrap items-center gap-2 overflow-x-auto pt-1" aria-label="Mess property filters">
        <span className="mr-1 flex shrink-0 items-center text-[11px] font-bold uppercase tracking-wider text-slate-400">
          <Filter className="mr-1 h-3 w-3" /> Filters:
        </span>
        <SortBySelect value={propertySort} options={sortOptions} onChange={setPropertySort} />
        <div className="relative ml-auto w-72 shrink-0">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={propertySearch}
            onChange={(event) => setPropertySearch(event.target.value)}
            placeholder="Search mess-enabled properties..."
            aria-label="Search mess properties"
            className="w-full border border-slate-300 bg-white py-1.5 pl-9 pr-3 font-mono text-xs dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
      </div>

      {isAllProperties && (
        <div role="tablist" aria-label="Mess-enabled properties" className="flex flex-nowrap gap-1.5 overflow-x-auto">
          {filteredProperties.map((property) => (
            <button
              key={property.id}
              type="button"
              role="tab"
              aria-selected={selectedTabPropertyId === property.id}
              onClick={() => setSelectedPropertyTab(property.id)}
              className={`border px-3 py-2 text-xs font-mono ${
                selectedTabPropertyId === property.id
                  ? 'border-slate-900 bg-slate-900 text-white dark:border-blue-600 dark:bg-blue-600'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {property.name}
            </button>
          ))}
          {!filteredProperties.length && (
            <p className="shrink-0 border border-slate-200 p-3 text-xs text-slate-500 dark:border-slate-700">
              No properties with an active Mess Fee match this filter.
            </p>
          )}
        </div>
      )}

      {!eligibleProperties.some((property) => property.id === selectedTabPropertyId) ? (
        <p className="border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          Mess management is available only for hostels with an active Mess Fee in property fee configuration.
        </p>
      ) : loading ? (
        <LoadingIndicator label="Loading mess management" className="p-8" />
      ) : !activeFacility ? (
        <div className="border border-slate-200 bg-white p-5 text-sm dark:border-slate-700 dark:bg-slate-800">
          <p className="font-semibold">{activeProperty?.name} does not have a mess set up yet.</p>
          <p className="mt-1 text-xs text-slate-500">Create the property's single mess to start scheduling its weekly menu and recording expenses.</p>
          {activeProperty?.hasMessFee && (
            <button
              type="button"
              onClick={() => void createMess()}
              disabled={saving}
              className="mt-4 inline-flex items-center gap-2 bg-blue-700 px-3 py-2 text-xs font-bold uppercase text-white disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" /> Create mess
            </button>
          )}
        </div>
      ) : (
        isExpensesPage ? (
          <div className="space-y-5">
            <div className="flex flex-nowrap items-center justify-between gap-3 overflow-x-auto">
              <label className="flex items-center gap-2 text-xs font-mono text-slate-500">
                Expense month
                <input
                  type="month"
                  value={selectedMonth}
                  onChange={(event) => {
                    if (event.target.value) {
                      setSelectedMonth(event.target.value);
                      setExpenseForm({ expenseDate: `${event.target.value}-01`, description: '', amount: '' });
                      setEditingExpenseId(null);
                    }
                  }}
                  aria-label="Expense month"
                  className="border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-800"
                />
              </label>
              <div className="flex flex-nowrap items-center gap-2">
                <SortBySelect value={expenseSort} options={sortOptions} onChange={setExpenseSort} />
                <div className="relative w-64 shrink-0">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={expenseSearch}
                    onChange={(event) => setExpenseSearch(event.target.value)}
                    placeholder="Search expenses..."
                    aria-label="Search expenses"
                    className="w-full border border-slate-300 bg-white py-1.5 pl-9 pr-3 font-mono text-xs dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
              </div>
            </div>

            <section className="space-y-3">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold uppercase">{activeProperty?.name} · {monthLabel(selectedMonth)}</h2>
                  <p className="text-xs text-slate-500">Monthly total: {activeProperty?.currency} {selectedMonthTotal.toLocaleString()}</p>
                </div>
              </div>
              <form onSubmit={saveExpense} className="grid gap-3 border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800 md:grid-cols-[1fr_2fr_1fr_auto]">
                <label className="space-y-1 text-xs font-semibold">
                  Expense date
                  <input
                    required
                    type="date"
                    min={`${selectedMonth}-01`}
                    max={`${selectedMonth}-${new Date(Number(selectedMonth.slice(0, 4)), Number(selectedMonth.slice(5, 7)), 0).getDate()}`}
                    value={expenseForm.expenseDate}
                    onChange={(event) => setExpenseForm((current) => ({ ...current, expenseDate: event.target.value }))}
                    className={inputClass}
                  />
                </label>
                <label className="space-y-1 text-xs font-semibold">
                  Expense description
                  <input
                    required
                    maxLength={255}
                    value={expenseForm.description}
                    onChange={(event) => setExpenseForm((current) => ({ ...current, description: event.target.value }))}
                    placeholder="e.g. Vegetables and groceries"
                    className={inputClass}
                  />
                </label>
                <label className="space-y-1 text-xs font-semibold">
                  Amount ({activeProperty?.currency})
                  <input
                    required
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={expenseForm.amount}
                    onChange={(event) => setExpenseForm((current) => ({ ...current, amount: event.target.value }))}
                    className={inputClass}
                  />
                </label>
                <div className="flex items-end gap-2">
                  <button disabled={saving} className="inline-flex items-center gap-2 bg-blue-700 px-3 py-2 text-xs font-bold uppercase text-white disabled:opacity-50">
                    {editingExpenseId ? <Pencil className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                    {editingExpenseId ? 'Update' : 'Record'}
                  </button>
                  {editingExpenseId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingExpenseId(null);
                        setExpenseForm({ expenseDate: `${selectedMonth}-01`, description: '', amount: '' });
                      }}
                      className="border border-slate-300 px-3 py-2 text-xs font-bold uppercase dark:border-slate-700"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              {expensesLoading ? <LoadingIndicator label="Loading monthly expenses" className="p-5" /> : (
                <div className="overflow-x-auto border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
                  <table className="w-full min-w-[560px] text-left text-xs">
                    <thead className="bg-slate-100 text-[10px] uppercase tracking-wide text-slate-500 dark:bg-slate-900">
                      <tr><th className="p-3">Date</th><th className="p-3">Expense</th><th className="p-3 text-right">Amount</th><th className="p-3">Action</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                      {visibleExpensePageItems.map((expense) => (
                        <tr key={expense.id}>
                          <td className="p-3 whitespace-nowrap">{formatDate(expense.expenseDate)}</td>
                          <td className="p-3 font-semibold">{expense.description}</td>
                          <td className="p-3 text-right font-mono">{activeProperty?.currency} {Number(expense.amount).toLocaleString()}</td>
                          <td className="p-3">
                            <button type="button" onClick={() => startEditingExpense(expense, selectedMonth)} className="inline-flex items-center gap-1 font-bold text-blue-700 dark:text-blue-300">
                              <Pencil className="h-3 w-3" /> Edit
                            </button>
                          </td>
                        </tr>
                      ))}
                      {!visibleMonthExpenses.length && (
                        <tr><td colSpan={4} className="p-5 text-center text-slate-500">No expenses match this month and search.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
              <TablePagination
                label="Monthly mess expenses"
                page={currentExpensePage}
                pageCount={expensePageCount}
                pageSize={expensePageSize}
                totalItems={visibleMonthExpenses.length}
                onPageChange={setExpensePage}
              />
            </section>

            <section className="space-y-3 border-t border-slate-200 pt-5 dark:border-slate-800">
              <div>
                <h2 className="text-sm font-bold uppercase">Last month · {monthLabel(previousMonth)}</h2>
                <p className="text-xs text-slate-500">Monthly total: {activeProperty?.currency} {previousMonthTotal.toLocaleString()}</p>
              </div>
              <div className="overflow-x-auto border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
                <table className="w-full min-w-[560px] text-left text-xs">
                  <thead className="bg-slate-100 text-[10px] uppercase tracking-wide text-slate-500 dark:bg-slate-900">
                    <tr><th className="p-3">Date</th><th className="p-3">Expense</th><th className="p-3 text-right">Amount</th><th className="p-3">Action</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                    {visiblePreviousExpensePageItems.map((expense) => (
                      <tr key={expense.id}>
                        <td className="p-3 whitespace-nowrap">{formatDate(expense.expenseDate)}</td>
                        <td className="p-3 font-semibold">{expense.description}</td>
                        <td className="p-3 text-right font-mono">{activeProperty?.currency} {Number(expense.amount).toLocaleString()}</td>
                        <td className="p-3">
                          <button type="button" onClick={() => startEditingExpense(expense, previousMonth)} className="inline-flex items-center gap-1 font-bold text-blue-700 dark:text-blue-300">
                            <Pencil className="h-3 w-3" /> Edit
                          </button>
                        </td>
                      </tr>
                    ))}
                    {!visiblePreviousMonthExpenses.length && (
                      <tr><td colSpan={4} className="p-5 text-center text-slate-500">No expenses recorded last month.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        ) : (
          <div className="space-y-6">
            <section className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold uppercase">{activeProperty?.name} · Weekly menu</h2>
                  <p className="text-xs text-slate-500">Past and current menus are read-only; upcoming days can be edited.</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous week"
                    onClick={() => setWeekStart((value) => {
                      const date = new Date(`${value}T00:00:00`);
                      date.setDate(date.getDate() - 7);
                      return localDateString(date);
                    })}
                    className="border border-slate-300 p-2 dark:border-slate-700"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <label className="flex items-center gap-2 text-xs font-mono text-slate-500">
                    <CalendarDays className="h-4 w-4" />
                    <input
                      type="date"
                      aria-label="Choose menu week"
                      value={weekStart}
                      onChange={(event) => event.target.value && setWeekStart(startOfWeek(new Date(`${event.target.value}T00:00:00`)))}
                      className="border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-800"
                    />
                  </label>
                  <button
                    type="button"
                    aria-label="Next week"
                    onClick={() => setWeekStart((value) => {
                      const date = new Date(`${value}T00:00:00`);
                      date.setDate(date.getDate() + 7);
                      return localDateString(date);
                    })}
                    className="border border-slate-300 p-2 dark:border-slate-700"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <span className="text-xs text-slate-500">{formatDate(weekStart)} – {formatDate(selectedWeekEnd)}</span>
                </div>
              </div>
              <TablePagination
                label="Last month mess expenses"
                page={currentPreviousExpensePage}
                pageCount={previousExpensePageCount}
                pageSize={expensePageSize}
                totalItems={visiblePreviousMonthExpenses.length}
                onPageChange={setPreviousExpensePage}
              />
              {menusLoading ? <LoadingIndicator label="Loading weekly menu" className="p-8" /> : (
                <div className="grid gap-3 xl:grid-cols-2">
                  {weekDates.map((date) => {
                    const locked = date <= localDateString(new Date());
                    const dateMealIds = menusByDate[date] || [];
                    const dayMenuSnapshots = menuSnapshotsByDate[date] || [];
                    return (
                      <form key={date} onSubmit={(event) => void saveMenu(event, date)} className="space-y-3 border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2 dark:border-slate-700">
                          <h3 className="text-xs font-bold uppercase">{formatDate(date)}</h3>
                          <span className={`px-2 py-1 text-[10px] font-bold uppercase ${locked ? 'bg-slate-200 text-slate-600 dark:bg-slate-700' : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'}`}>
                            {date < localDateString(new Date()) ? 'Historical' : locked ? 'Today · read only' : 'Upcoming'}
                          </span>
                        </div>
                        {categories.map((category) => {
                          const categoryMeals = meals.filter((meal) => meal.category === category);
                          const scheduledMeals = dayMenuSnapshots.filter((item) => item.mealCategory === category);
                          return (
                            <fieldset key={category} className="space-y-1">
                              <legend className="text-[10px] font-bold uppercase tracking-wide text-slate-500">{category}</legend>
                              {locked ? (
                                <p className="text-xs text-slate-700 dark:text-slate-300">
                                  {scheduledMeals.length
                                    ? scheduledMeals.map((item) => item.mealItem.name).join(', ')
                                    : 'No menu scheduled'}
                                </p>
                              ) : categoryMeals.length ? categoryMeals.map((meal) => (
                                <label key={meal.id} className="flex items-start gap-2 text-xs">
                                  <input
                                    type="checkbox"
                                    disabled={saving}
                                    checked={dateMealIds.includes(meal.id)}
                                    onChange={(event) => setMenusByDate((current) => ({
                                      ...current,
                                      [date]: event.target.checked
                                        ? [...(current[date] || []), meal.id]
                                        : (current[date] || []).filter((id) => id !== meal.id),
                                    }))}
                                  />
                                  <span>{meal.name} · {meal.dietaryType.replaceAll('_', ' ')}</span>
                                </label>
                              )                              ) : <p className="text-xs text-slate-400">No meals in this category.</p>}
                            </fieldset>
                          );
                        })}
                        {!locked && (
                          <button disabled={saving} className="bg-blue-700 px-3 py-1.5 text-[10px] font-bold uppercase text-white disabled:opacity-50">
                            Save day menu
                          </button>
                        )}
                      </form>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="space-y-3 border-t border-slate-200 pt-5 dark:border-slate-800">
              <h2 className="text-sm font-bold uppercase">Meal library</h2>
              <form onSubmit={saveMeal} className="grid gap-3 border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800 md:grid-cols-4">
                <input required maxLength={100} aria-label="Meal name" placeholder="Meal name" value={mealForm.name} onChange={(event) => setMealForm((current) => ({ ...current, name: event.target.value }))} className={inputClass} />
                <select aria-label="Meal category" value={mealForm.category} onChange={(event) => setMealForm((current) => ({ ...current, category: event.target.value as MealCategory }))} className={inputClass}>
                  {categories.map((category) => <option key={category} value={category}>{category.replaceAll('_', ' ')}</option>)}
                </select>
                <select aria-label="Dietary type" value={mealForm.dietaryType} onChange={(event) => setMealForm((current) => ({ ...current, dietaryType: event.target.value as DietaryType }))} className={inputClass}>
                  {dietaryTypes.map((type) => <option key={type} value={type}>{type.replaceAll('_', ' ')}</option>)}
                </select>
                <input maxLength={5000} aria-label="Ingredients" placeholder="Ingredients (optional)" value={mealForm.ingredients} onChange={(event) => setMealForm((current) => ({ ...current, ingredients: event.target.value }))} className={inputClass} />
                <div className="flex gap-2 md:col-span-4">
                  <button disabled={saving} className="bg-emerald-700 px-3 py-2 text-xs font-bold uppercase text-white disabled:opacity-60">{editingMealId ? 'Update meal' : 'Add meal'}</button>
                  {editingMealId && <button type="button" onClick={() => { setEditingMealId(null); setMealForm(emptyMealForm); }} className="border border-slate-300 px-3 py-2 text-xs font-bold uppercase dark:border-slate-700">Cancel</button>}
                </div>
              </form>
              <div className="divide-y divide-slate-200 border border-slate-200 bg-white dark:divide-slate-700 dark:border-slate-700 dark:bg-slate-800">
                {meals.map((meal) => (
                  <article key={meal.id} className="flex flex-wrap items-center justify-between gap-3 p-3 text-xs">
                    <div><strong>{meal.name}</strong><span className="ml-2 text-slate-500">{meal.category} · {meal.dietaryType}{meal.ingredients ? ` · ${meal.ingredients}` : ''}</span></div>
                    <button type="button" onClick={() => { setEditingMealId(meal.id); setMealForm({ name: meal.name, category: meal.category, dietaryType: meal.dietaryType, ingredients: meal.ingredients || '' }); }} className="font-bold text-blue-700 dark:text-blue-300">Edit</button>
                  </article>
                ))}
                {!meals.length && <p className="p-4 text-xs text-slate-500">No meal items have been created.</p>}
              </div>
            </section>
          </div>
        )
      )}
    </section>
  );
};
