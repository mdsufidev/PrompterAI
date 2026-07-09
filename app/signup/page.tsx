import Link from "next/link";
import AuthLayout from "@/components/auth/AuthLayout";
import SignUpForm from "@/components/auth/SignUpForm";

export default function SignUpPage() {
  return (
    <AuthLayout
      eyebrow="Create Account"
      title="Build better prompts with your own workspace."
      description="Create a PrompterAI account to access a polished AI prompt builder experience across sessions."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-neutral-900 hover:underline dark:text-neutral-100">
            Log in
          </Link>
        </>
      }
    >
      <SignUpForm />
    </AuthLayout>
  );
}
