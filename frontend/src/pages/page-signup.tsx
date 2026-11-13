import type { SubmitHandler } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/button/button";
import { Input } from "../components/input/input";
import { usePostUser } from "../hooks/usePostUser";
import { useZodForm } from "../hooks/useZodForm";
import { userFormZodSchema, type UserFormZodSchema } from "../schemas/userFormZodSchema";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../helpers/api";
import { notifyError, notifySuccess } from "../helpers/notifications";
import { useAuth } from "../contexts/auth-context";
import { fetchAllPages } from "../helpers/fetchAllPages";

type SignUpForm = UserFormZodSchema;

function SignUp() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: pendingUsers, isError: pendingError } = useQuery({
    queryKey: ["pending-users"],
    queryFn: () => fetchAllPages<{ id: string; name: string; email: string }>("/accounts/pending", "users"),
    enabled: user?.roles === "ADMIN",
  });
  const { mutate: activate, isPending: isActivating } = useMutation({
    mutationFn: (id: string) => api.patch(`/accounts/${id}/activate`),
    onSuccess: () => { void queryClient.invalidateQueries({ queryKey: ["pending-users"] }); notifySuccess("Conta ativada com sucesso."); },
    onError: () => notifyError("Não foi possível ativar a conta. Tente novamente."),
  });
  const { mutate: createUser, isPending } = usePostUser();
  const {
    handleSubmit,
    register,
    reset,
    formState: { errors },
  } = useZodForm(userFormZodSchema);

  const handleSignUp: SubmitHandler<SignUpForm> = (data) => {
    createUser(data, {
      onSuccess: () => {
        reset();
      },
    });
  };

  return (
    <div className="flex flex-col items-center px-4 sm:px-12 lg:px-24 pt-10 sm:pt-14">
      <h2 className="text-2xl font-bold mb-4">Cadastro de Usuário</h2>

      <div className="flex flex-col w-full max-w-lg gap-4">
        <div className=" bg-white/50 rounded-xl shadow-md p-6">
          <h3 className="text-md mb-2">Adicionar novo usuário</h3>
          <p className="text-sm text-slate-500 mb-6">
            Cadastre um funcionário e ative a conta para liberar o acesso ao painel.
          </p>

          <form
            className="flex flex-col gap-6"
            onSubmit={handleSubmit(handleSignUp)}
          >
            <Input
              label="Nome"
              type="text"
              placeholder="Nome completo"
              {...register("name")}
              error={errors.name?.message}
              disabled={isPending}
            />

            <Input
              label="E-mail"
              type="email"
              placeholder="seu@email.com"
              {...register("email")}
              error={errors.email?.message}
              disabled={isPending}
            />

            <Input
              label="Senha"
              type="password"
              placeholder="******"
              {...register("password")}
              error={errors.password?.message}
              disabled={isPending}
            />

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button type="submit" disabled={isPending} isLoading={isPending}>
                {isPending ? "Cadastrando..." : "Cadastrar"}
              </Button>
              <Button
                type="button"
                color="bg-zinc-600"
                className="text-slate-900"
                onClick={() => navigate("/dashboard")}
                disabled={isPending}
              >
                Voltar
              </Button>
            </div>
          </form>
        </div>
        {user?.roles === "ADMIN" && (
          <div className="bg-white/50 rounded-xl shadow-md p-6">
            <h3 className="text-md mb-2">Contas aguardando ativação</h3>
            {pendingError && <p>Não foi possível carregar as contas pendentes.</p>}
            {pendingUsers?.length === 0 && <p>Nenhuma conta pendente.</p>}
            {pendingUsers?.map((pending) => (
              <div key={pending.id} className="flex flex-col gap-3 sm:flex-row">
                <span>{pending.name} ({pending.email})</span>
                <Button type="button" disabled={isActivating} onClick={() => activate(pending.id)}>Ativar</Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default SignUp;
