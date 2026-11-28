import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { ArrowLeft, HeartHandshake, MailCheck, ShieldCheck } from "lucide-react";
import toast from "react-hot-toast";
import { Button, Card, Field, SelectField } from "../components/ui";
import { errorMessage } from "../api/client";
import { userService } from "../api/userService";
import { useAuth } from "../contexts/useAuth";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});
type LoginValues = z.infer<typeof loginSchema>;

const registerSchema = z.object({
  fullName: z.string().trim().min(1, "Enter your full name").max(120),
  email: z.string().email("Enter a valid email address").max(254),
  phoneNumber: z.string().regex(/^\+91[6-9]\d{9}$/, "Use an Indian mobile number in +91 format"),
  password: z.string().min(12, "Use at least 12 characters").max(72).regex(/[a-z]/, "Include a lowercase letter").regex(/[A-Z]/, "Include an uppercase letter").regex(/\d/, "Include a number").regex(/[^\da-zA-Z\s]/, "Include a symbol"),
  otp: z.string().regex(/^\d{6}$/, "Enter the 6-digit email code"),
  role: z.enum(["FAMILY", "COMPANION"]),
});
type RegisterValues = z.infer<typeof registerSchema>;

function AuthFrame({ children, subtitle }: { children: ReactNode; subtitle: string }) {
  return (
    <div className="grid min-h-[calc(100vh-76px)] bg-white lg:grid-cols-[.85fr_1.15fr]">
      <div className="hidden flex-col justify-between bg-forest p-10 text-white lg:flex xl:p-14">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold"><HeartHandshake size={25} />startocare.</Link>
        <div className="max-w-md"><p className="text-xs font-bold uppercase tracking-[.2em] text-white/65">A little more peace of mind</p><h2 className="mt-4 text-4xl font-semibold leading-tight">Here for the journey, not just the appointment.</h2><p className="mt-5 text-sm leading-7 text-white/75">{subtitle}</p></div>
        <p className="text-xs text-white/55">Care, with a little more comfort.</p>
      </div>
      <div className="flex items-center justify-center px-5 py-12 sm:px-10"><div className="w-full max-w-[460px]"><Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-forest"><ArrowLeft size={16} /> Back to StartoCare</Link>{children}</div></div>
    </div>
  );
}

export function LoginPage() {
  const { acceptSession, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [busy, setBusy] = useState(false);
  const form = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });
  useEffect(() => { if (user) navigate("/app", { replace: true }); }, [user, navigate]);
  if (user) return null;
  const onSubmit = async (data: LoginValues) => {
    setBusy(true);
    try {
      const { data: session } = await userService.login(data.email.trim(), data.password);
      acceptSession(session.token, session.expiresIn, session.user);
      toast.success(`Welcome back, ${session.user.fullName.split(" ")[0]}.`);
      navigate((location.state as { from?: string } | null)?.from || "/app", { replace: true });
    } catch (error) { toast.error(errorMessage(error)); }
    finally { setBusy(false); }
  };
  return <AuthFrame subtitle="Sign in to manage your family bookings, companion requests or StartoCare operations."><p className="text-xs font-bold uppercase tracking-[.18em] text-forest">Welcome back</p><h1 className="mt-3 text-3xl font-semibold tracking-tight">Sign in to your account</h1><p className="mt-2 text-sm text-muted">Your next step is right where you left it.</p><Card className="mt-7 border-0 p-0 shadow-none"><form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5"><Field label="Email address" type="email" autoComplete="email" placeholder="you@example.com" {...form.register("email")} error={form.formState.errors.email?.message} /><Field label="Password" type="password" autoComplete="current-password" placeholder="Your password" {...form.register("password")} error={form.formState.errors.password?.message} /><Button type="submit" className="w-full" busy={busy}>Sign in</Button></form></Card><p className="mt-6 text-center text-sm text-muted">New to StartoCare? <Link to="/register" className="font-semibold text-forest">Create an account</Link></p><p className="mt-6 rounded-xl bg-canvas p-3 text-xs leading-5 text-muted">Password reset is not available in the current backend. Contact your administrator if you cannot sign in.</p></AuthFrame>;
}

export function RegisterPage() {
  const { acceptSession, user } = useAuth();
  const navigate = useNavigate();
  const [otpBusy, setOtpBusy] = useState(false);
  const [registerBusy, setRegisterBusy] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: "", email: "", phoneNumber: "+91", password: "", otp: "", role: "FAMILY" },
  });
  useEffect(() => { if (user) navigate("/app", { replace: true }); }, [user, navigate]);
  if (user) return null;

  const sendOtp = async () => {
    const valid = await form.trigger("email");
    if (!valid) return;
    setOtpBusy(true);
    try {
      await userService.sendOtp(form.getValues("email").trim());
      setOtpSent(true);
      toast.success("A verification code has been sent to your email.");
    } catch (error) { toast.error(errorMessage(error)); }
    finally { setOtpBusy(false); }
  };
  const onSubmit = async (data: RegisterValues) => {
    setRegisterBusy(true);
    try {
      const { data: session } = await userService.register({ ...data, email: data.email.trim() });
      acceptSession(session.token, session.expiresIn, session.user);
      toast.success("Your StartoCare account is ready.");
      navigate(session.user.role === "COMPANION" ? "/app/companion" : "/app", { replace: true });
    } catch (error) { toast.error(errorMessage(error)); }
    finally { setRegisterBusy(false); }
  };

  return <AuthFrame subtitle="Create an account to find a verified companion or apply to support families in your community."><p className="text-xs font-bold uppercase tracking-[.18em] text-forest">Join StartoCare</p><h1 className="mt-3 text-3xl font-semibold tracking-tight">Create your account</h1><p className="mt-2 text-sm text-muted">A few details to get started.</p><form onSubmit={form.handleSubmit(onSubmit)} className="mt-7 space-y-4">
    <Field label="Full name" autoComplete="name" placeholder="Your full name" {...form.register("fullName")} error={form.formState.errors.fullName?.message} />
    <Field label="Email address" type="email" autoComplete="email" placeholder="you@example.com" {...form.register("email")} error={form.formState.errors.email?.message} />
    <div className="flex flex-wrap items-end gap-3"><div className="min-w-[220px] flex-1"><Field label="Email verification code" inputMode="numeric" maxLength={6} placeholder="6-digit code" {...form.register("otp")} error={form.formState.errors.otp?.message} /></div><Button type="button" variant="secondary" busy={otpBusy} onClick={sendOtp}><MailCheck size={16} />{otpSent ? "Resend code" : "Send code"}</Button></div>
    <Field label="Mobile number" type="tel" placeholder="+919876543210" {...form.register("phoneNumber")} error={form.formState.errors.phoneNumber?.message} />
    <Field label="Password" type="password" autoComplete="new-password" placeholder="12+ chars, upper/lowercase, number and symbol" {...form.register("password")} error={form.formState.errors.password?.message} />
    <SelectField label="I’m joining as" {...form.register("role")}><option value="FAMILY">Family — find care support</option><option value="COMPANION">Companion — apply to provide care</option></SelectField>
    <p className="flex items-start gap-2 text-xs leading-5 text-muted"><ShieldCheck size={15} className="mt-0.5 shrink-0 text-forest" />Your email code expires after 5 minutes. Companion accounts require an admin verification before appearing in searches.</p>
    <Button type="submit" className="w-full" busy={registerBusy}>Create account</Button>
  </form><p className="mt-6 text-center text-sm text-muted">Already have an account? <Link to="/login" className="font-semibold text-forest">Sign in</Link></p></AuthFrame>;
}
