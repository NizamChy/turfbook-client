"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import toast from "react-hot-toast";
import { api, messageOf } from "@/lib/api";
import { useAuth } from "@/context/AuthProvider";
import Avatar from "@/components/Avatar";
import { Spinner } from "@/components/ui";
import type { User } from "@/types";

type Field = "name" | "phone" | "photo";

export default function ProfilePage() {
  const { user } = useAuth();
  // The dashboard layout only renders pages once the user is known.
  if (!user) return null;
  return <ProfileForm user={user} />;
}

function ProfileForm({ user }: { user: User }) {
  const { setUser } = useAuth();
  const [values, setValues] = useState({ name: user.name, phone: user.phone || "", photo: user.photo || "" });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [busy, setBusy] = useState(false);

  const set = (k: Field) => (e: ChangeEvent<HTMLInputElement>) => setValues({ ...values, [k]: e.target.value });

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errs: Partial<Record<Field, string>> = {};
    if (values.name.trim().length < 2) errs.name = "At least 2 characters";
    if (values.phone && !/^\+?[\d\s-]{6,20}$/.test(values.phone)) errs.phone = "Enter a valid phone number";
    if (values.photo && !/^https?:\/\/\S+$/.test(values.photo)) errs.photo = "Must be a link starting with http";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setBusy(true);
    try {
      const { user } = await api<{ user: User }>("/auth/me", { method: "PATCH", body: values });
      setUser(user);
      toast.success("Profile saved");
    } catch (err) {
      toast.error(messageOf(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <h1 className="mb-5 text-2xl font-bold">Profile</h1>
      <form onSubmit={onSubmit} noValidate className="card max-w-xl space-y-4 p-6">
        <div className="flex items-center gap-4">
          <Avatar user={{ ...user, photo: values.photo }} size={64} />
          <div>
            <p className="font-semibold">{user.email}</p>
            <p className="text-sm capitalize text-gray-500">
              {user.role} · signed up with {user.provider === "google" ? "Google" : "email"}
            </p>
          </div>
        </div>
        <div>
          <label className="label" htmlFor="name">Name</label>
          <input id="name" className="input" value={values.name} onChange={set("name")} />
          {errors.name && <p className="field-error">{errors.name}</p>}
        </div>
        <div>
          <label className="label" htmlFor="phone">Phone</label>
          <input id="phone" className="input" value={values.phone} onChange={set("phone")} placeholder="01XXXXXXXXX" />
          {errors.phone && <p className="field-error">{errors.phone}</p>}
        </div>
        <div>
          <label className="label" htmlFor="photo">Photo link</label>
          <input id="photo" className="input" value={values.photo} onChange={set("photo")} placeholder="https://..." />
          {errors.photo && <p className="field-error">{errors.photo}</p>}
        </div>
        <button className="btn-primary" disabled={busy}>
          {busy && <Spinner className="h-4 w-4" />} Save
        </button>
      </form>
    </>
  );
}
