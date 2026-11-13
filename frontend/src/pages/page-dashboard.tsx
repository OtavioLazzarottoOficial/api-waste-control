import { useMemo, useState } from "react";
import Card from "../components/card";
import { Button } from "../components/button/button";
import { Input } from "../components/input/input";
import { useFetchMeals } from "../hooks/useFetchMeals";
import { useFetchWastes } from "../hooks/useFetchWastes";
import { useFetchFoods } from "../hooks/useFetchFoods";
import { useGenerateWasteReport } from "../hooks/useGenerateWasteReport";
import { useAuth } from "../contexts/auth-context";
import { notifyError } from "../helpers/notifications";
import { formatWeight } from "../helpers/quantity";
import { dayLabel, dayNumber, periodMetrics } from "../helpers/dashboardMetrics";

const labels = { LEFTOVER: "Sobrou", ITSPOILED: "Estragou", ERROR_PREPARATION: "Erro no preparo" };
const displayDate = (date: string) => date.split("-").reverse().join("/");
const percent = (part: number, total: number) => total > 0 ? `${new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(part / total * 100)}%` : "—";
const today = () => { const now = new Date(); return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`; };

export default function Dashboard() {
  const { data: meals, isError: mealsError } = useFetchMeals();
  const { data: wastes, isError: wastesError } = useFetchWastes();
  const { data: foods, isError: foodsError } = useFetchFoods();
  const { mutate: generateReport, isPending: isGenerating } = useGenerateWasteReport();
  const { user } = useAuth();
  const [end, setEnd] = useState(today);
  const [start, setStart] = useState(() => dayLabel(dayNumber(today()) - 29));
  const [reportStart, setReportStart] = useState("");
  const [reportEnd, setReportEnd] = useState("");
  const duration = dayNumber(end) - dayNumber(start) + 1;
  const valid = !!start && !!end && Number.isFinite(duration) && duration >= 1 && duration <= 366;
  const ready = meals !== undefined && wastes !== undefined;
  const current = useMemo(() => valid && ready ? periodMetrics(meals, wastes, start, end) : null, [meals, wastes, start, end, valid, ready]);
  const previous = useMemo(() => valid && ready ? periodMetrics(meals, wastes, dayLabel(dayNumber(start) - duration), dayLabel(dayNumber(start) - 1)) : null, [meals, wastes, start, duration, valid, ready]);
  const setPreset = (days: number) => { const last = today(); setEnd(last); setStart(dayLabel(dayNumber(last) - days + 1)); };
  const download = (event: React.FormEvent) => {
    event.preventDefault();
    const days = dayNumber(reportEnd) - dayNumber(reportStart) + 1;
    if (!reportStart || !reportEnd || !Number.isFinite(days) || days < 1 || days > 366) { notifyError("Selecione um período válido de até 366 dias."); return; }
    generateReport({ startDate: reportStart, endDate: reportEnd });
  };
  if (mealsError || wastesError || foodsError) return <div className="px-4 sm:px-12 lg:px-24 pt-10">Não foi possível carregar os dados do painel.</div>;
  const maxTrend = Math.max(0, ...(current?.trend.map((bucket) => bucket.weight) ?? []));
  const comparison = current && previous ? previous.wasted > 0
    ? `${current.wasted >= previous.wasted ? "+" : ""}${new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format((current.wasted - previous.wasted) / previous.wasted * 100)}% em relação ao período anterior`
    : previous.wasted === 0 && current.wasted === 0 ? "Sem desperdício nos dois períodos" : "Sem desperdício no período anterior para comparação percentual" : "Carregando...";
  return (
    <div className="flex flex-col px-4 sm:px-12 lg:px-24 pt-10 sm:pt-14 gap-6 pb-16">
      <div><h2 className="text-2xl font-bold">Visão Geral</h2><p className="text-sm text-slate-600 mt-2">Os indicadores e desperdícios são agrupados pela data da refeição vinculada. O relatório usa a data de registro do desperdício.</p></div>
      <div className="bg-white/50 rounded-xl shadow-md p-6 flex flex-wrap items-end gap-4">
        <Input label="De" type="date" value={start} onChange={(e) => setStart(e.target.value)} />
        <Input label="Até" type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
        <Button type="button" onClick={() => setPreset(7)}>Últimos 7 dias</Button>
        <Button type="button" onClick={() => setPreset(30)}>Últimos 30 dias</Button>
        {!valid && <p className="w-full text-sm text-red-600">Selecione um período válido de até 366 dias.</p>}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card title="Refeições no período" value={current?.meals.length} color="border-orange-500" />
        <Card title="Total servido" value={current ? formatWeight(current.served) : undefined} color="border-blue-500" />
        <Card title="Total consumido" value={current ? formatWeight(current.consumed) : undefined} color="border-cyan-500" />
        <Card title="Total desperdiçado" value={current ? formatWeight(current.wasted) : undefined} description={current ? `${current.wastes.length} registros` : undefined} color="border-rose-500" />
        <Card title="Taxa de desperdício" value={current ? percent(current.wasted, current.served) : undefined} description="Peso desperdiçado ÷ peso servido" color="border-red-500" />
        <Card title="Aproveitamento" value={current ? percent(current.consumed, current.served) : undefined} description="Peso consumido ÷ peso servido" color="border-green-500" />
        <Card title="Alimento mais desperdiçado" value={current ? current.topFoods[0]?.[0] ?? "Nenhum" : undefined} description={current?.topFoods[0] ? formatWeight(current.topFoods[0][1]) : undefined} color="border-amber-500" />
        <Card title="Alimentos cadastrados" value={foods?.length} description="Total no sistema, independentemente do período" color="border-emerald-500" />
      </div>
      {current && previous && <>
        <div className="bg-white/50 rounded-xl shadow-md p-6">
          <h3 className="text-lg font-bold">Evolução do desperdício</h3>
          <p className="text-sm text-slate-600 mt-1">{comparison}. Período anterior: {displayDate(dayLabel(dayNumber(start) - duration))} a {displayDate(dayLabel(dayNumber(start) - 1))}, total de {formatWeight(previous.wasted)}.</p>
          <div className="flex flex-col gap-3 mt-5">{current.trend.map((bucket) => <div key={bucket.start} className="grid grid-cols-[minmax(7rem,auto)_1fr_auto] gap-3 items-center text-sm"><span className="text-slate-600">{displayDate(bucket.start)}{bucket.start !== bucket.end ? ` a ${displayDate(bucket.end)}` : ""}</span><div className="h-3 bg-black/5 rounded-full overflow-hidden"><div className="h-full bg-orange-500 rounded-full" style={{ width: `${maxTrend > 0 ? bucket.weight / maxTrend * 100 : 0}%` }} /></div><strong>{formatWeight(bucket.weight)}</strong></div>)}</div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white/50 rounded-xl shadow-md p-6"><h3 className="text-lg font-bold">Desperdício por motivo</h3><p className="text-sm text-slate-500 mb-4">Peso e número de registros no período.</p><div className="flex flex-col gap-4">{current.byReason.map((item) => <div key={item.reason}><div className="flex justify-between gap-2 text-sm"><span>{labels[item.reason]}</span><strong>{formatWeight(item.weight)} · {item.count} {item.count === 1 ? "registro" : "registros"}</strong></div><div className="h-2 bg-black/5 rounded-full mt-2"><div className="h-full bg-orange-500 rounded-full" style={{ width: `${current.wasted > 0 ? item.weight / current.wasted * 100 : 0}%` }} /></div></div>)}</div></div>
          <div className="bg-white/50 rounded-xl shadow-md p-6"><h3 className="text-lg font-bold">Desperdício por turno</h3><p className="text-sm text-slate-500 mb-4">Peso e proporção em relação ao servido.</p><div className="flex flex-col gap-4">{current.byTurn.map((item) => <div key={item.turn} className="border-b border-black/10 pb-3 last:border-0"><strong>{item.turn === "DINNER" ? "Almoço" : "Jantar"}</strong><p className="text-sm text-slate-600 mt-1">{item.count} refeições · Servido: {formatWeight(item.served)} · Desperdiçado: {formatWeight(item.wasted)} · Taxa: {percent(item.wasted, item.served)}</p></div>)}</div></div>
          <div className="bg-white/50 rounded-xl shadow-md p-6"><h3 className="text-lg font-bold">Alimentos mais desperdiçados</h3><div className="flex flex-col gap-3 mt-4">{current.topFoods.length ? current.topFoods.map(([name, weight]) => <div key={name} className="flex justify-between gap-3 text-sm"><span>{name}</span><strong>{formatWeight(weight)} ({percent(weight, current.wasted)})</strong></div>) : <p className="text-sm text-slate-500">Nenhum desperdício no período.</p>}</div></div>
          <div className="bg-white/50 rounded-xl shadow-md p-6"><h3 className="text-lg font-bold">Refeições recentes no período</h3><div className="flex flex-col gap-3 mt-4">{current.meals.length ? [...current.meals].sort((a,b) => b.date.localeCompare(a.date)).slice(0,4).map((meal) => <div key={meal.id} className="flex justify-between text-sm gap-3"><span>{displayDate(meal.date.slice(0,10))} · {meal.turn === "DINNER" ? "Almoço" : "Jantar"}</span><span>{meal.mealItems?.length ?? 0} itens</span></div>) : <p className="text-sm text-slate-500">Nenhuma refeição no período.</p>}</div></div>
        </div>
      </>}
      {user?.roles === "ADMIN" && <div className="bg-white/50 rounded-xl shadow-md p-6"><h3 className="text-lg font-bold">Relatório de desperdício</h3><p className="text-sm text-slate-500 mb-4">Filtrado pela data de registro em UTC. Até 366 dias e 10.000 registros.</p><form onSubmit={download} className="flex flex-wrap gap-4 items-end"><Input label="Data inicial" type="date" value={reportStart} onChange={(e) => setReportStart(e.target.value)} /><Input label="Data final" type="date" value={reportEnd} onChange={(e) => setReportEnd(e.target.value)} /><Button type="submit" disabled={isGenerating} isLoading={isGenerating}>{isGenerating ? "Gerando PDF..." : "Baixar relatório (PDF)"}</Button></form></div>}
    </div>
  );
}
