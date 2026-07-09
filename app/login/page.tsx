import Link from "next/link";
import AuthLayout from "@/components/auth/AuthLayout";
import LoginForm from "@/components/auth/LoginForm";

export default function LoginPage() {
  return (
    <AuthLayout
      eyebrow="PrompterAI Auth"
      title="Welcome back to PrompterAI."
      description="Log in to keep your prompt workflow synced, organized, and ready whenever you return."
      footer={
        <>
          New to PrompterAI?{" "}
          <Link href="/signup" className="font-semibold text-neutral-900 hover:underline dark:text-neutral-100">
            Create an account
          </Link>
        </>
      }
    >
      <LoginForm />
    </AuthLayout>
  );
}
