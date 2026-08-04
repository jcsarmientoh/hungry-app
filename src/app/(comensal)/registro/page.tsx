import { Suspense } from "react";
import { AuthForm } from "@/components/comensal/AuthForm";

export default function RegistroPage() {
  return (
    <Suspense>
      <AuthForm mode="registro" />
    </Suspense>
  );
}
