"use client";

import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ArrowLeft, Check, Upload, FileText, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SpaceTour } from "@/components/leasing/SpaceTour";
import { cn } from "@/lib/utils";
import { useAdmin } from "@/store/admin";

const schema = z.object({
  persona: z.enum(["Fashion", "Food", "Services"]),
  spaceSize: z.enum(["kiosk", "small", "medium", "large", "anchor"]),
  name: z.string().min(2, "Please enter your name"),
  email: z.string().email("Valid email required"),
  phone: z.string().min(8, "Phone number required"),
  company: z.string().optional(),
  message: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

const steps = [
  { id: 1, title: "Business Persona" },
  { id: 2, title: "Space Requirements" },
  { id: 3, title: "Contact" },
  { id: 4, title: "Documents" },
];

const spaceOptions = [
  { value: "kiosk", label: "Small Kiosk", desc: "Pop-up or kiosk space" },
  { value: "small", label: "Small Unit", desc: "≈ 50–100 m²" },
  { value: "medium", label: "Medium Unit", desc: "≈ 100–250 m²" },
  { value: "large", label: "Large Unit", desc: "≈ 250–500 m²" },
  { value: "anchor", label: "Anchor Tenant", desc: "500 m²+" },
] as const;

export default function LeasingPage() {
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    mode: "onChange",
  });

  const persona = watch("persona");
  const spaceSize = watch("spaceSize");

  const simulateUpload = (selected: File) => {
    setFile(selected);
    setUploading(true);
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          setUploading(false);
          return 100;
        }
        return p + 8 + Math.random() * 12;
      });
    }, 180);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const f = e.dataTransfer.files?.[0];
    if (f) simulateUpload(f);
  };

  const addLeasing = useAdmin((s) => s.addLeasing);

  const onSubmit = async (data: FormData) => {
    try {
      await fetch("/api/leasing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, fileName: file?.name }),
      });
    } catch {
      // Demo: still complete UX if API unreachable
    }
    addLeasing({
      persona: data.persona,
      spaceSize: data.spaceSize,
      name: data.name,
      email: data.email,
      phone: data.phone,
      company: data.company,
      message: data.message,
      fileName: file?.name,
    });
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md text-center"
        >
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-forest text-white shadow-lg">
            <Check className="h-8 w-8" />
          </div>
          <h1 className="font-serif text-3xl font-medium text-forest">
            Application received
          </h1>
          <p className="mt-3 text-ink-muted leading-relaxed">
            Thank you. Our leasing team will review your enquiry and get back
            within 2–3 business days.
          </p>
          <Button asChild className="mt-8 rounded-full" variant="terracotta">
            <a href="/">Back to home</a>
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="bg-sand min-h-screen">
      <section className="relative overflow-hidden bg-forest text-white">
        <div className="absolute inset-0 opacity-30">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1497366216548-37526070297c?w=1600&q=80"
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-forest/80 via-forest/70 to-forest" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-[11px] font-semibold uppercase tracking-[0.22em] text-terracotta"
          >
            Leasing
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.06, duration: 0.7 }}
            className="mt-3 max-w-3xl font-serif text-4xl sm:text-5xl md:text-6xl font-medium leading-[1.05]"
          >
            Join the brands people come back for
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.14 }}
            className="mt-4 max-w-xl text-white/75 leading-relaxed"
          >
            Premium footfall, free parking, strong anchors and a lifestyle
            destination in the Ezulwini Valley.
          </motion.p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <SpaceTour />

        <div className="mt-16 max-w-2xl mx-auto">
          <div className="mb-8 flex items-center justify-between gap-2">
            {steps.map((s) => (
              <div key={s.id} className="flex-1 text-center">
                <div
                  className={cn(
                    "mx-auto flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-colors",
                    step === s.id
                      ? "bg-terracotta text-white"
                      : step > s.id
                        ? "bg-forest text-white"
                        : "bg-forest/10 text-forest/50"
                  )}
                >
                  {step > s.id ? <Check className="h-4 w-4" /> : s.id}
                </div>
                <p className="mt-2 hidden text-[10px] font-semibold uppercase tracking-wider text-ink-muted sm:block">
                  {s.title}
                </p>
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="rounded-2xl border border-forest/10 bg-white p-6 sm:p-8 shadow-sm space-y-6">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4"
                >
                  <h2 className="font-serif text-2xl text-forest">Business persona</h2>
                  <p className="text-sm text-ink-muted">What kind of offer will you bring?</p>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {(["Fashion", "Food", "Services"] as const).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setValue("persona", p, { shouldValidate: true })}
                        className={cn(
                          "rounded-xl border px-4 py-5 text-left transition-all",
                          persona === p
                            ? "border-terracotta bg-terracotta/5 shadow-sm"
                            : "border-forest/10 hover:border-forest/25"
                        )}
                      >
                        <span className="font-serif text-lg text-forest">{p}</span>
                      </button>
                    ))}
                  </div>
                  {errors.persona && (
                    <p className="text-sm text-red-600">{errors.persona.message}</p>
                  )}
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4"
                >
                  <h2 className="font-serif text-2xl text-forest">Space requirements</h2>
                  <div className="grid gap-3">
                    {spaceOptions.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          setValue("spaceSize", opt.value, { shouldValidate: true })
                        }
                        className={cn(
                          "flex items-center justify-between rounded-xl border px-4 py-4 text-left transition-all",
                          spaceSize === opt.value
                            ? "border-terracotta bg-terracotta/5"
                            : "border-forest/10 hover:border-forest/25"
                        )}
                      >
                        <div>
                          <p className="font-medium text-forest">{opt.label}</p>
                          <p className="text-sm text-ink-muted">{opt.desc}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                  {errors.spaceSize && (
                    <p className="text-sm text-red-600">{errors.spaceSize.message}</p>
                  )}
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4"
                >
                  <h2 className="font-serif text-2xl text-forest">Contact details</h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                        Full name
                      </label>
                      <input
                        {...register("name")}
                        className="mt-1.5 w-full rounded-xl border border-forest/15 bg-sand/40 px-3.5 py-2.5 text-sm outline-none focus:border-terracotta"
                      />
                      {errors.name && (
                        <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                      )}
                    </div>
                    <div>
                      <label className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                        Email
                      </label>
                      <input
                        type="email"
                        {...register("email")}
                        className="mt-1.5 w-full rounded-xl border border-forest/15 bg-sand/40 px-3.5 py-2.5 text-sm outline-none focus:border-terracotta"
                      />
                      {errors.email && (
                        <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                      )}
                    </div>
                    <div>
                      <label className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                        Phone
                      </label>
                      <input
                        {...register("phone")}
                        className="mt-1.5 w-full rounded-xl border border-forest/15 bg-sand/40 px-3.5 py-2.5 text-sm outline-none focus:border-terracotta"
                      />
                      {errors.phone && (
                        <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>
                      )}
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                        Company (optional)
                      </label>
                      <input
                        {...register("company")}
                        className="mt-1.5 w-full rounded-xl border border-forest/15 bg-sand/40 px-3.5 py-2.5 text-sm outline-none focus:border-terracotta"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                        Message (optional)
                      </label>
                      <textarea
                        {...register("message")}
                        rows={3}
                        className="mt-1.5 w-full rounded-xl border border-forest/15 bg-sand/40 px-3.5 py-2.5 text-sm outline-none focus:border-terracotta"
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 4 && (
                <motion.div
                  key="step4"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4"
                >
                  <h2 className="font-serif text-2xl text-forest">Documents</h2>
                  <p className="text-sm text-ink-muted">
                    Optional — attach a company profile or concept note.
                  </p>
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={onDrop}
                    className="rounded-2xl border-2 border-dashed border-forest/15 bg-sand/30 p-8 text-center"
                  >
                    {file ? (
                      <div className="flex items-center justify-center gap-3">
                        <FileText className="h-5 w-5 text-terracotta" />
                        <span className="text-sm font-medium text-forest">{file.name}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setFile(null);
                            setUploadProgress(0);
                          }}
                          className="rounded-full p-1 hover:bg-forest/10"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <Upload className="mx-auto h-8 w-8 text-forest/30" />
                        <p className="mt-3 text-sm text-ink-muted">
                          Drag a file here, or{" "}
                          <button
                            type="button"
                            className="font-semibold text-terracotta"
                            onClick={() => inputRef.current?.click()}
                          >
                            browse
                          </button>
                        </p>
                        <input
                          ref={inputRef}
                          type="file"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) simulateUpload(f);
                          }}
                        />
                      </>
                    )}
                    {uploading && (
                      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-forest/10">
                        <div
                          className="h-full bg-terracotta transition-all"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex items-center justify-between pt-4 border-t border-forest/10">
              <Button
                type="button"
                variant="outline"
                className="rounded-full gap-1.5"
                disabled={step === 1}
                onClick={() => setStep((s) => Math.max(1, s - 1))}
              >
                <ArrowLeft className="h-4 w-4" /> Back
              </Button>
              {step < 4 ? (
                <Button
                  type="button"
                  variant="terracotta"
                  className="rounded-full gap-1.5"
                  onClick={() => setStep((s) => Math.min(4, s + 1))}
                >
                  Continue <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button type="submit" variant="terracotta" className="rounded-full gap-1.5">
                  Submit enquiry <ArrowRight className="h-4 w-4" />
                </Button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
