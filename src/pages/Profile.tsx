import { isAxiosError } from "axios";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import LoadingSpinner from "../components/LoadingSpinner";
import LoginButton from "../components/LoginButton";
import RoleCard from "../components/RoleCard";
import Card from "../components/ui/Card";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { getMe, type MeUser } from "../services/auth";
import { listMyRoles, type Role } from "../services/roles";

export default function Profile() {
  const { user, loading } = useAuth();
  const [me, setMe] = useState<MeUser | null>(null);
  const [roles, setRoles] = useState<Role[] | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    async function loadProfile() {
      if (!user) return;
      setLoadingData(true);
      try {
        const [meData, myRoles] = await Promise.all([
          getMe(),
          listMyRoles({ order: "desc", limit: 50 }),
        ]);
        setMe(meData);
        setRoles(myRoles);
      } catch (e: unknown) {
        console.error("[Profile] loadProfile error:", e);
        const message = isAxiosError(e)
          ? (e.response?.data as { error?: string })?.error ?? e.message
          : e instanceof Error
          ? e.message
          : "Falha ao carregar perfil";
        addToast({ type: "error", message });
      } finally {
        setLoadingData(false);
      }
    }
    loadProfile();
  }, [user, addToast]);

  if (!user) {
    return (
      <section className="min-h-screen w-full p-6 grid gap-4">
        <Card>
          <div className="card-header">
<h1 className="page-title">Perfil do Usuário</h1>
          </div>
          <div className="card-body">
            <p className="mb-4">
              Você precisa estar autenticado para visualizar seu perfil.
            </p>
            <LoginButton />
          </div>
        </Card>
      </section>
    );
  }

  return (
    <section className="min-h-screen w-full p-6 grid gap-6">
      <Card>
        <div className="card-header">
<h1 className="page-title">Perfil do Usuário</h1>
        </div>
        <div className="card-body">
          {loading || loadingData ? (
            <div className="py-6 flex justify-center">
              <LoadingSpinner />
            </div>
          ) : (
            <div className="flex items-center gap-4">
              {me?.photoURL ? (
                <img
                  src={me.photoURL}
                  alt="Avatar"
                  className="w-16 h-16 rounded-full object-cover"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-gray-200" />
              )}
              <div>
                <div className="font-medium">
                  {me?.displayName || user.displayName || user.email}
                </div>
                {me?.email && (
                  <div className="text-sm text-gray-600">{me.email}</div>
                )}
                <div className="text-xs text-gray-500">
                  UID: {me?.uid || user.uid}
                </div>
              </div>
            </div>
          )}
        </div>
      </Card>

      <Card>
        <div className="card-header flex items-center justify-between gap-2">
          <Link
            to="/roles/create"
            className="btn-primary w-full sm:w-auto text-center"
          >
            Criar Rôle
          </Link>
        </div>
        <div className="card-header flex items-center justify-between gap-2">
          <h3 className="text-base font-semibold">Meus Rôles</h3>
        </div>
        <div className="card-body grid gap-3">
          {loadingData && (
            <div className="py-6 flex justify-center">
              <LoadingSpinner />
            </div>
          )}
          {!loadingData && roles && roles.length === 0 && (
            <p className="text-gray-600">Você ainda não criou nenhum rôle.</p>
          )}
          {!loadingData && roles && roles.length > 0 && (
            <div className="grid gap-3">
              {roles.map((r) => (
                <RoleCard key={r.id} role={r} />
              ))}
            </div>
          )}
        </div>
      </Card>
    </section>
  );
}
