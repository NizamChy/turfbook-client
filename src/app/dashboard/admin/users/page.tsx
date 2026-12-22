"use client";

import { useEffect, useState } from "react";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { api, messageOf } from "@/lib/api";
import { useAuth } from "@/context/AuthProvider";
import Avatar from "@/components/Avatar";
import ConfirmButton from "@/components/ConfirmButton";
import { EmptyState, ErrorState, PageLoader, Pagination } from "@/components/ui";
import type { Paged, Role, User } from "@/types";

export default function AdminUsers() {
  const { user: me } = useAuth();
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<Role | "">("");
  const [page, setPage] = useState(1);
  const qc = useQueryClient();

  // Debounced search
  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const { data, error, refetch } = useQuery({
    queryKey: ["users", { query, role, page }],
    queryFn: () => api<Paged<User>>("/admin/users", { query: { search: query, role, page, limit: 10 } }),
    placeholderData: keepPreviousData,
  });
  const load = () => qc.invalidateQueries({ queryKey: ["users"] });

  const changeRole = async (u: User, newRole: Role) => {
    try {
      await api(`/admin/users/${u._id}/role`, { method: "PATCH", body: { role: newRole } });
      toast.success(`${u.name} is now ${newRole}`);
      load();
    } catch (e) {
      toast.error(messageOf(e));
    }
  };

  const toggleBlock = async (u: User) => {
    try {
      await api(`/admin/users/${u._id}/block`, { method: "PATCH", body: { isBlocked: !u.isBlocked } });
      toast.success(u.isBlocked ? `${u.name} unblocked` : `${u.name} blocked`);
      load();
    } catch (e) {
      toast.error(messageOf(e));
    }
  };

  return (
    <>
      <h1 className="mb-5 text-2xl font-bold">Users</h1>
      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <input className="input sm:max-w-xs" placeholder="Search name or email..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select
          className="input sm:max-w-[160px]"
          value={role}
          onChange={(e) => {
            setRole(e.target.value as Role | "");
            setPage(1);
          }}
        >
          <option value="">All roles</option>
          <option value="player">Players</option>
          <option value="owner">Owners</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      {error ? (
        <ErrorState message={error.message} onRetry={refetch} />
      ) : !data ? (
        <PageLoader />
      ) : data.items.length === 0 ? (
        <EmptyState title="No users found" />
      ) : (
        <>
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.items.map((u) => {
                  const isMe = u._id === me?._id;
                  return (
                    <tr key={u._id}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar user={u} size={32} />
                          <div>
                            <p className="font-medium">
                              {u.name} {isMe && <span className="text-xs text-gray-400">(you)</span>}
                            </p>
                            <p className="text-xs text-gray-500">
                              {u.email} {u.provider === "google" && "· Google"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-500">{u.createdAt ? new Date(u.createdAt).toLocaleDateString("en-GB") : "-"}</td>
                      <td className="px-4 py-3">
                        <select
                          className="input py-1"
                          value={u.role}
                          disabled={isMe}
                          onChange={(e) => changeRole(u, e.target.value as Role)}
                          aria-label={`Role of ${u.name}`}
                        >
                          <option value="player">Player</option>
                          <option value="owner">Owner</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        {u.isBlocked ? (
                          <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700">Blocked</span>
                        ) : (
                          <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-semibold text-brand-700">Active</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {!isMe &&
                          (u.isBlocked ? (
                            <button className="btn-outline px-3 py-1 text-xs" onClick={() => toggleBlock(u)}>
                              Unblock
                            </button>
                          ) : (
                            <ConfirmButton className="btn-outline px-3 py-1 text-xs text-red-600" onConfirm={() => toggleBlock(u)}>
                              Block
                            </ConfirmButton>
                          ))}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        </>
      )}
    </>
  );
}
