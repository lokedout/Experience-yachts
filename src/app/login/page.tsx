import type { Metadata } from "next";
import { PageHeader } from "@/components/site-chrome";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;
  return (
    <>
      <PageHeader title="Sign in" intro="Customers, owners and brokers all sign in here." />
      <div className="mx-auto max-w-sm px-4 py-12">
        <LoginForm next={typeof next === "string" ? next : "/dashboard"} />
      </div>
    </>
  );
}
