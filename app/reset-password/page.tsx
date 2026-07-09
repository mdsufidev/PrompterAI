import AuthLayout from "@/components/auth/AuthLayout";
import PasswordResetForm from "@/components/auth/PasswordResetForm";

export default function ResetPasswordPage() {
  return (
    <AuthLayout
      eyebrow="Account Recovery"
      title="Reset access securely."
      description="Use Firebase password reset to recover your account without exposing credentials."
    >
      <PasswordResetForm />
    </AuthLayout>
  );
}
