import type { SubmitHandler } from "react-hook-form";
import { Navigate } from "react-router-dom";
import { Button } from "../components/button/button";
import { Input } from "../components/input/input";
import { Select } from "../components/select/select";
import { useAuth } from "../contexts/auth-context";
import { useZodForm } from "../hooks/useZodForm";
import { useChangeUserRole, useCreateUser, useFetchUsers, useSetUserActive } from "../hooks/useUsers";
import { adminUserFormZodSchema, Roles, type AdminUserFormZodSchema } from "../schemas/userFormZodSchema";

const roleOptions = [
  { value: Roles.EMPLOYEE, label: "Funcionário" },
  { value: Roles.ADMIN, label: "Administrador" },
];

function Users() {
  const { user } = useAuth();
  const isAdmin = user?.roles === "ADMIN";
  const { data: users, isLoading, isError } = useFetchUsers(isAdmin);
  const { mutate: createUser, isPending: isCreating } = useCreateUser();
  const { mutate: setActive, isPending: isTogglingActive } = useSetUserActive();
  const { mutate: changeRole, isPending: isChangingRole } = useChangeUserRole();
  const { handleSubmit, register, reset, formState: { errors } } = useZodForm(adminUserFormZodSchema, {
    defaultValues: { roles: Roles.EMPLOYEE },
  });

  if (!isAdmin) return <Navigate to="/dashboard" replace />;

  const handleCreate: SubmitHandler<AdminUserFormZodSchema> = (data) => {
    createUser(data, { onSuccess: () => reset({ name: "", email: "", password: "", roles: Roles.EMPLOYEE }) });
  };

  const busy = isTogglingActive || isChangingRole;

  return (
    <div className="flex flex-col items-center px-4 sm:px-12 lg:px-24 pt-10 sm:pt-14">
      <h2 className="text-2xl font-bold mb-4">Usuários</h2>

      <div className="flex flex-col w-full max-w-4xl gap-4">
        <div className="bg-white/50 rounded-xl shadow-md p-6">
          <h3 className="text-md mb-2">Adicionar novo usuário</h3>
          <p className="text-sm text-slate-500 mb-6">O usuário criado aqui já nasce ativo, com o perfil escolhido.</p>
          <form className="grid grid-cols-1 sm:grid-cols-2 gap-4" onSubmit={handleSubmit(handleCreate)}>
            <Input label="Nome" type="text" placeholder="Nome completo" {...register("name")} error={errors.name?.message} disabled={isCreating} />
            <Input label="E-mail" type="email" placeholder="seu@email.com" {...register("email")} error={errors.email?.message} disabled={isCreating} />
            <Input label="Senha" type="password" placeholder="Mínimo 8 caracteres" {...register("password")} error={errors.password?.message} disabled={isCreating} />
            <Select label="Perfil" options={roleOptions} {...register("roles")} error={errors.roles?.message} disabled={isCreating} />
            <div className="sm:col-span-2">
              <Button type="submit" disabled={isCreating} isLoading={isCreating}>
                {isCreating ? "Criando..." : "Criar usuário"}
              </Button>
            </div>
          </form>
        </div>

        <div className="bg-white/50 rounded-xl shadow-md p-6">
          <h3 className="text-md mb-4">Usuários cadastrados</h3>
          {isLoading && <p className="text-sm text-slate-500">Carregando...</p>}
          {isError && <p className="text-sm text-red-600">Não foi possível carregar os usuários.</p>}
          {users?.length === 0 && <p className="text-sm text-slate-500">Nenhum usuário cadastrado.</p>}
          <ul className="flex flex-col divide-y divide-black/10">
            {users?.map((item) => {
              const isSelf = item.id === user?.id;
              return (
                <li key={item.id} className="flex flex-col gap-3 py-3 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{item.name}{isSelf && " (você)"}</p>
                    <p className="text-sm text-slate-600 truncate">{item.email}</p>
                    <span className={`inline-block mt-1 rounded-full px-2 py-0.5 text-xs font-semibold ${item.active ? "bg-green-100 text-green-800" : "bg-slate-200 text-slate-700"}`}>
                      {item.active ? "Ativo" : "Inativo"}
                    </span>
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                    <Select
                      aria-label={`Perfil de ${item.name}`}
                      options={roleOptions}
                      value={item.roles}
                      disabled={isSelf || busy}
                      onChange={(event) => changeRole({ id: item.id, roles: event.target.value as "ADMIN" | "EMPLOYEE" })}
                    />
                    <Button
                      type="button"
                      color={item.active ? "bg-red-500" : "bg-green-600"}
                      disabled={isSelf || busy}
                      onClick={() => setActive({ id: item.id, active: !item.active })}
                    >
                      {item.active ? "Desativar" : "Ativar"}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default Users;
