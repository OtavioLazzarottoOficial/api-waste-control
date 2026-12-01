import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaPrint } from "react-icons/fa";
import { Button } from "../components/button/button";
import { Input } from "../components/input/input";
import { Select } from "../components/select/select";
import { useFetchMeals } from "../hooks/useFetchMeals";
import {
  useAddMealToWeeklyMenu,
  useCreateWeeklyMenu,
  useDeleteWeeklyMenu,
  useEditWeeklyMenu,
  useFetchWeeklyMenus,
  useRemoveMealFromWeeklyMenu,
  useWeeklyMenu,
} from "../hooks/useWeeklyMenus";
import { turnLabel } from "../helpers/turns";
import { displayIsoDate, mondayOf } from "../helpers/week";
import type { WeeklyMenuDay } from "../models/weekly-menu.model";

const today = () => new Date().toISOString().slice(0, 10);

function WeeklyMenu() {
  const navigate = useNavigate();
  const { data: menus, isLoading: isLoadingMenus, isError: menusError } = useFetchWeeklyMenus();
  const { data: meals } = useFetchMeals();
  const [selectedId, setSelectedId] = useState("");
  const [newWeekDate, setNewWeekDate] = useState(today());
  const [newTitle, setNewTitle] = useState("");
  const [titleDraft, setTitleDraft] = useState<{ id: string; value: string } | null>(null);

  // Sem seleção explícita, mostra a semana mais recente.
  const activeId = selectedId || menus?.[0]?.id || "";
  const { data: menu, isLoading: isLoadingMenu, isError: menuError } = useWeeklyMenu(activeId);
  const title = menu && titleDraft?.id === menu.id ? titleDraft.value : menu?.title ?? "";
  const setTitle = (value: string) => menu && setTitleDraft({ id: menu.id, value });
  const createMenu = useCreateWeeklyMenu();
  const editMenu = useEditWeeklyMenu();
  const deleteMenu = useDeleteWeeklyMenu();

  const usedMealIds = useMemo(
    () => new Set(menu?.days.flatMap((day) => day.entries.map((entry) => entry.mealId)) ?? []),
    [menu],
  );

  const handleCreate = () => {
    const weekStart = mondayOf(newWeekDate);
    createMenu.mutate(
      { weekStart, title: newTitle.trim() || undefined },
      { onSuccess: (created) => { setSelectedId(created.id); setNewTitle(""); } },
    );
  };

  const handleDelete = () => {
    if (!menu) return;
    if (!window.confirm("Excluir este cardápio semanal? As refeições continuam cadastradas.")) return;
    deleteMenu.mutate(menu.id, { onSuccess: () => setSelectedId("") });
  };

  return (
    <div className="flex flex-col px-4 sm:px-8 lg:px-12 pt-10 sm:pt-14 pb-10 gap-4">
      <div>
        <h2 className="text-2xl font-bold">Cardápio semanal</h2>
        <p className="text-sm text-slate-600 mt-1">Monte a semana associando as refeições a cada dia. Para imprimir, use o botão "Imprimir".</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white/50 rounded-xl shadow-md p-6 flex flex-col gap-4">
          <h3 className="text-md font-semibold">Nova semana</h3>
          <p className="text-sm text-slate-500">Escolha qualquer dia: o cardápio começa na segunda-feira dessa semana.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Dia da semana" type="date" value={newWeekDate} onChange={(e) => setNewWeekDate(e.target.value)} />
            <Input label="Título (opcional)" type="text" placeholder="Ex.: Semana de Natal" value={newTitle} maxLength={120} onChange={(e) => setNewTitle(e.target.value)} />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" onClick={handleCreate} disabled={!newWeekDate || createMenu.isPending} isLoading={createMenu.isPending}>
              Criar cardápio da semana
            </Button>
            {newWeekDate && (
              <span className="text-sm text-slate-600">
                Semana de {displayIsoDate(mondayOf(newWeekDate))}
              </span>
            )}
          </div>
        </div>

        <div className="bg-white/50 rounded-xl shadow-md p-6 flex flex-col gap-4">
          <h3 className="text-md font-semibold">Semana cadastrada</h3>
          {isLoadingMenus && <p className="text-sm text-slate-500">Carregando...</p>}
          {menusError && <p className="text-sm text-red-600">Não foi possível carregar os cardápios.</p>}
          {menus?.length === 0 && <p className="text-sm text-slate-500">Nenhum cardápio semanal cadastrado ainda.</p>}
          {!!menus?.length && (
            <Select
              label="Selecione a semana"
              value={activeId}
              onChange={(e) => setSelectedId(e.target.value)}
              options={menus.map((item) => ({
                value: item.id,
                label: `${displayIsoDate(item.weekStart)} a ${displayIsoDate(item.weekEnd)}${item.title ? ` — ${item.title}` : ""}`,
              }))}
            />
          )}
          {menu && (
            <div className="flex flex-col sm:flex-row sm:items-end gap-3">
              <div className="flex-1">
                <Input label="Título" type="text" value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} />
              </div>
              <Button type="button" onClick={() => editMenu.mutate({ id: menu.id, title: title.trim() || null })} disabled={editMenu.isPending}>
                Salvar título
              </Button>
              <Button type="button" color="bg-slate-800" onClick={() => navigate(`/cardapio?semana=${menu.id}`)}>
                <FaPrint /> Imprimir
              </Button>
              <Button type="button" color="bg-red-500" onClick={handleDelete} disabled={deleteMenu.isPending}>
                Excluir semana
              </Button>
            </div>
          )}
        </div>
      </div>

      {activeId && isLoadingMenu && <p className="text-sm text-slate-500">Carregando cardápio...</p>}
      {activeId && menuError && <p className="text-sm text-red-600">Não foi possível carregar o cardápio selecionado.</p>}

      {menu && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-7 gap-4">
          {menu.days.map((day) => (
            <DayColumn
              key={day.weekday}
              menuId={menu.id}
              day={day}
              availableMeals={(meals ?? []).filter((meal) => meal.id && meal.date.slice(0, 10) === day.date && !usedMealIds.has(meal.id))}
            />
          ))}
        </div>
      )}
    </div>
  );
}

type DayColumnProps = {
  menuId: string;
  day: WeeklyMenuDay;
  availableMeals: { id?: string; turn: string }[];
};

function DayColumn({ menuId, day, availableMeals }: DayColumnProps) {
  const [mealId, setMealId] = useState("");
  const addMeal = useAddMealToWeeklyMenu();
  const removeMeal = useRemoveMealFromWeeklyMenu();

  return (
    <div className="bg-white/50 rounded-xl shadow-md p-4 flex flex-col gap-3 min-w-0" data-testid={`weekday-${day.weekday}`}>
      <div>
        <h4 className="font-bold">{day.name}</h4>
        <p className="text-xs text-slate-500">{displayIsoDate(day.date)}</p>
      </div>

      {day.entries.length === 0 && <p className="text-sm text-slate-500">Nenhuma refeição.</p>}
      <ul className="flex flex-col gap-2">
        {day.entries.map((entry) => (
          <li key={entry.id} className="rounded-lg border border-black/10 bg-white/70 p-2 text-sm">
            <div className="flex items-start justify-between gap-2">
              <strong>{turnLabel(entry.meal?.turn)}</strong>
              <button
                type="button"
                className="text-xs text-red-600 hover:underline cursor-pointer"
                disabled={removeMeal.isPending}
                onClick={() => removeMeal.mutate({ id: menuId, entryId: entry.id })}
              >
                Remover
              </button>
            </div>
            <p className="text-slate-600 break-words">
              {entry.meal?.mealItems?.length
                ? entry.meal.mealItems.map((item) => item.food?.name ?? "Alimento").join(", ")
                : "Sem alimentos cadastrados"}
            </p>
            {entry.meal?.id && (
              <Link to={`/food-details/${entry.meal.id}`} className="text-xs text-orange-700 hover:underline">
                Ver refeição
              </Link>
            )}
          </li>
        ))}
      </ul>

      <div className="mt-auto flex flex-col gap-2">
        {availableMeals.length ? (
          <>
            <Select
              aria-label={`Refeição para ${day.name}`}
              value={mealId}
              onChange={(e) => setMealId(e.target.value)}
              options={[
                { value: "", label: "Selecione a refeição" },
                ...availableMeals.map((meal) => ({ value: meal.id!, label: turnLabel(meal.turn) })),
              ]}
            />
            <Button
              type="button"
              disabled={!mealId || addMeal.isPending}
              onClick={() => addMeal.mutate({ id: menuId, mealId, weekday: day.weekday }, { onSuccess: () => setMealId("") })}
            >
              Adicionar
            </Button>
          </>
        ) : (
          <p className="text-xs text-slate-500">
            Sem refeições disponíveis nesta data. <Link to="/meals" className="text-orange-700 hover:underline">Cadastrar refeição</Link>
          </p>
        )}
      </div>
    </div>
  );
}

export default WeeklyMenu;
