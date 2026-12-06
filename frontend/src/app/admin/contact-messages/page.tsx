"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import Link from "next/link";
import { api } from "@/lib/api";

type ContactMessage = {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
};

export default function AdminContactMessagesPage() {
  const client = useQueryClient();
  const [notice, setNotice] = useState("");
  const { data = [], isLoading, isError } = useQuery<ContactMessage[]>({
    queryKey: ["adminContactMessages"],
    queryFn: async () => (await api.get<ContactMessage[]>("/admin/contact-messages")).data,
  });
  const updateReadStatus = useMutation({
    mutationFn: ({ id, isRead }: { id: string; isRead: boolean }) =>
      api.patch(`/admin/contact-messages/${id}`, { isRead }),
    onSuccess: () => {
      setNotice("Message status updated.");
      client.invalidateQueries({ queryKey: ["adminContactMessages"] });
    },
    onError: (error) => {
      const message = axios.isAxiosError<{ error?: string }>(error) ? error.response?.data?.error : undefined;
      setNotice(message || "Could not update the message.");
    },
  });

  if (isLoading) return <p className="p-12">Loading contact messages...</p>;
  if (isError) return <p className="p-12">Admin login required or messages could not be loaded.</p>;

  return (
    <main className="mx-auto max-w-4xl px-5 py-12">
      <Link href="/admin" className="underline">Dashboard</Link>
      <h1 className="my-6 text-3xl font-black">Contact messages</h1>
      {notice && <p role="status" className="mb-5 text-sm font-bold">{notice}</p>}
      {data.length === 0 ? (
        <p className="border-y border-gray-200 py-12 text-center text-sm text-gray-600">No contact messages yet.</p>
      ) : (
        <div className="divide-y border-y border-gray-200">
          {data.map((message) => (
            <article key={message.id} className="py-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-500">{message.subject}</p>
                  <h2 className="mt-1 font-bold">{message.name}</h2>
                </div>
                <span className="rounded-full border border-gray-300 px-3 py-1 text-xs font-bold">
                  {message.isRead ? "Read" : "Unread"}
                </span>
              </div>
              <a href={`mailto:${message.email}`} className="mt-2 inline-block text-sm underline">{message.email}</a>
              <p className="mt-1 text-xs text-gray-500">{new Date(message.createdAt).toLocaleString()}</p>
              <p className="mt-4 whitespace-pre-wrap text-sm leading-6">{message.message}</p>
              <button
                type="button"
                disabled={updateReadStatus.isPending}
                onClick={() => updateReadStatus.mutate({ id: message.id, isRead: !message.isRead })}
                className="mt-4 border border-black px-4 py-2 text-xs font-bold disabled:opacity-60"
              >
                Mark as {message.isRead ? "unread" : "read"}
              </button>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
