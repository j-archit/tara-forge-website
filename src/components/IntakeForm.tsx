"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, CheckCircle2, Loader2, Upload, FileText, X } from "lucide-react";
import { trackFormStep, trackFileUpload } from "@/lib/analytics";
import { validateDesignFile } from "@/lib/intakeFile";
import { CONTACT } from "@/data/siteContent";

type FormState = "idle" | "submitting" | "success";

export function IntakeForm() {
  const [state, setState] = React.useState<FormState>("idle");
  const [file, setFile] = React.useState<File | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  
  const [formData, setFormData] = React.useState({
    name: "",
    email: "",
    projectType: "",
    material: "",
    description: "",
    hp_id: "", // Honeypot field
  });

  const selectFile = (selectedFile: File) => {
    const validationError = validateDesignFile(selectedFile);
    if (validationError) {
      setFile(null);
      alert(validationError);
      return;
    }
    setFile(selectedFile);
    trackFileUpload(selectedFile.name, selectedFile.size / (1024 * 1024));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) selectFile(selectedFile);
    e.target.value = "";
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      selectFile(e.dataTransfer.files[0]);
    }
  };

  const removeFile = () => setFile(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("submitting");
    trackFormStep('form_submit');
    
    // Updated to point to our secure server-side relay
    // This prevents leaking the Pi's Funnel URL and Auth Token to the client
    const RELAY_ENDPOINT = "/api/relay";

    let fileRead = !file;
    try {
      let fileData = null;
      let fileName = null;
      let fileType = null;

      if (file) {
        // Convert file to Base64 for the relay
        const reader = new FileReader();
        const base64Promise = new Promise<string>((resolve, reject) => {
          reader.onload = () => {
            const result = reader.result as string;
            resolve(result.split(',')[1]); // Extract base64 part
          };
          reader.onerror = () => reject(reader.error ?? new Error("Unable to read design file"));
          reader.onabort = () => reject(new Error("Design file reading was interrupted"));
          reader.readAsDataURL(file);
        });

        fileData = await base64Promise;
        fileRead = true;
        fileName = file.name;
        fileType = file.type || "application/octet-stream";
      }

      const payload = {
        ...formData,
        // Note: The 'token' is now securely injected by the server-side relay route
        hp_id: formData.hp_id,
        fileData,
        fileName,
        fileType
      };

      const response = await fetch(RELAY_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error("Relay rejected the transmission");
      }

      setState("success");
      trackFormStep('form_success');
    } catch (error) {
      console.error("Submission error:", error);
      alert(`There was an issue sending your design. Please try again or email us directly at ${CONTACT.email}`);
      setState("idle");
      trackFormStep('form_error', { error: fileRead ? 'submission_failed' : 'file_read_failed' });
    }
  };

  if (state === "success") {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center py-12 text-center"
      >
        <div className="relative mb-6">
          <div className="absolute inset-0 animate-ping rounded-full bg-brand-gold/20" />
          <CheckCircle2 className="relative h-16 w-16 text-brand-gold" />
        </div>
        <h3 className="text-2xl font-semibold text-slate-50">Transmission Received</h3>
        <p className="mt-2 text-slate-400">
          Your project blueprint and file have been queued for processing. <br />
          Our forge specialists will review it within 24 hours.
        </p>
        <button 
          onClick={() => { setState("idle"); setFile(null); }}
          className="mt-8 text-sm font-medium text-brand-gold hover:text-brand-gold-bright transition-colors"
        >
          Send another transmission
        </button>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0.001, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden rounded-3xl border border-slate-800/80 bg-slate-900/40 p-1px shadow-2xl"
    >
      <div className="relative rounded-[23px] bg-slate-950/80 p-8 md:p-10 backdrop-blur-xl">
        <header className="mb-8">
          <div className="flex items-center gap-3 mb-8 group justify-center md:justify-start">
            <span className="h-px w-10 bg-brand-gold/50" />
            <span className="text-sm font-bold uppercase tracking-[0.4em] text-brand-gold text-center">
              Project Intake
            </span>
            <span className="h-px w-10 bg-brand-gold/50" />
          </div>
          <h2 className="text-3xl font-semibold text-slate-50">Share Your <span className="celestial-gradient-text">Concept</span></h2>
          <p className="mt-2 text-sm text-slate-400">Provide the details, we&apos;ll handle the crafting.</p>
        </header>

        <form onSubmit={handleSubmit} className="grid gap-6 sm:grid-cols-2">
          {/* Honeypot field - Hidden from users */}
          <div className="hidden" aria-hidden="true">
            <input
              type="text"
              name="hp_id"
              tabIndex={-1}
              autoComplete="off"
              value={formData.hp_id}
              onChange={(e) => setFormData({ ...formData, hp_id: e.target.value })}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="name" className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Full Name <span className="text-brand-gold">*</span>
            </label>
            <input
              required
              id="name"
              type="text"
              placeholder="Cyrus Vesper"
              className="w-full rounded-xl border border-slate-800 bg-slate-900/50 px-4 py-3 text-slate-100 placeholder:text-slate-600 focus:border-brand-gold/50 focus:outline-none focus:ring-1 focus:ring-brand-gold/50 transition-all font-light"
              value={formData.name}
              onFocus={() => trackFormStep('form_start')}
              onBlur={(e) => { if (e.target.value) trackFormStep('field_filled', { field: 'name' }); }}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="email" className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Email Address <span className="text-brand-gold">*</span>
            </label>
            <input
              required
              id="email"
              type="email"
              placeholder="cyrus@nebula.com"
              className="w-full rounded-xl border border-slate-800 bg-slate-900/50 px-4 py-3 text-slate-100 placeholder:text-slate-600 focus:border-brand-gold/50 focus:outline-none focus:ring-1 focus:ring-brand-gold/50 transition-all font-light"
              value={formData.email}
              onBlur={(e) => { if (e.target.value) trackFormStep('field_filled', { field: 'email' }); }}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="projectType" className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Service Type <span className="text-brand-gold">*</span>
            </label>
            <select
              required
              id="projectType"
              className="w-full appearance-none rounded-xl border border-slate-800 bg-slate-900/50 px-4 py-3 text-slate-100 focus:border-brand-gold/50 focus:outline-none focus:ring-1 focus:ring-brand-gold/50 transition-all font-light"
              value={formData.projectType}
              onBlur={(e) => { if (e.target.value) trackFormStep('field_filled', { field: 'projectType' }); }}
              onChange={(e) => setFormData({ ...formData, projectType: e.target.value })}
            >
              <option value="" disabled>Select Service Type</option>
              <option value="prototyping">Rapid Prototyping</option>
              <option value="parts">Custom Parts</option>
              <option value="batch">Small Batch Production</option>
              <option value="figurine">Artistic / Figurine</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="material" className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Preferred Material <span className="text-brand-gold">*</span>
            </label>
            <select
              required
              id="material"
              className="w-full appearance-none rounded-xl border border-slate-800 bg-slate-900/50 px-4 py-3 text-slate-100 focus:border-brand-gold/50 focus:outline-none focus:ring-1 focus:ring-brand-gold/50 transition-all font-light"
              value={formData.material}
              onBlur={(e) => { if (e.target.value) trackFormStep('field_filled', { field: 'material' }); }}
              onChange={(e) => setFormData({ ...formData, material: e.target.value })}
            >
              <option value="" disabled>Select Preferred Material</option>
              <option value="pla">PLA (General Purpose)</option>
              <option value="petg">PETG (Durable / Functional)</option>
              <option value="other">Consultation Needed</option>
            </select>
          </div>

          <div className="col-span-full space-y-1.5">
            <label htmlFor="file-upload" className="text-xs font-semibold uppercase tracking-wider text-slate-500">Upload Your Design (STL, STEP, STP, 3MF)</label>
            <div
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              className={`relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 transition-all ${
                isDragging 
                  ? "border-brand-gold bg-brand-gold/10" 
                  : "border-slate-800 bg-slate-900/30 hover:bg-slate-900/50"
              } ${file ? "border-brand-gold/50 bg-brand-gold/5" : ""}`}
            >
              <input
                type="file"
                id="file-upload"
                className="absolute inset-0 z-0 w-full cursor-pointer opacity-0"
                accept=".stl,.step,.stp,.3mf"
                onChange={handleFileChange}
              />
              
              <AnimatePresence mode="wait">
                {file ? (
                  <motion.div 
                    key="file-selected"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="pointer-events-none relative z-10 flex items-center gap-4 text-left"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-gold/20">
                      <FileText className="h-6 w-6 text-brand-gold" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-200 line-clamp-1">{file.name}</p>
                      <p className="text-xs text-slate-500">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); removeFile(); }}
                      aria-label="Remove selected design file"
                      className="pointer-events-auto rounded-full p-2 hover:bg-slate-800 text-slate-400 hover:text-red-400 transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </motion.div>
                ) : (
                  <motion.div 
                    key="no-file"
                    className="pointer-events-none relative z-10 text-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <Upload className="mx-auto h-8 w-8 text-slate-600 mb-3" />
                    <p className="text-sm text-slate-300">
                      <span className="text-brand-gold font-semibold">Click to upload</span> or drag and drop
                    </p>
                    <p className="mt-1 text-xs text-slate-500">Max file size: 25MB</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="col-span-full space-y-1.5">
            <label htmlFor="description" className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Project Description <span className="text-brand-gold">*</span>
            </label>
            <textarea
              required
              id="description"
              rows={4}
              placeholder="Tell us about the dimensions, usage, and any specific tolerances required..."
              className="w-full resize-none rounded-xl border border-slate-800 bg-slate-900/50 px-4 py-3 text-slate-100 placeholder:text-slate-600 focus:border-brand-gold/50 focus:outline-none focus:ring-1 focus:ring-brand-gold/50 transition-all font-light"
              value={formData.description}
              onBlur={(e) => { if (e.target.value) trackFormStep('field_filled', { field: 'description' }); }}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="col-span-full pt-4">
            <button
              disabled={state === "submitting"}
              type="submit"
              className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-brand-gold px-8 py-4 text-sm font-bold text-slate-950 transition-all hover:bg-brand-gold-bright active:scale-95 disabled:opacity-70"
            >
              {state === "submitting" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Processing Design...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                  Send to the Forge
                </>
              )}
            </button>
            <p className="mt-4 text-center text-[10px] text-slate-500 uppercase tracking-widest leading-relaxed">
              Your designs are safe with us. <br />
              Secure and private project handling.
            </p>
          </div>
        </form>

        {/* Decorative elements */}
        <div className="absolute -left-12 -top-12 h-40 w-40 rounded-full bg-brand-gold/5 blur-[60px] pointer-events-none" />
        <div className="absolute -right-12 -bottom-12 h-40 w-40 rounded-full bg-blue-500/5 blur-[60px] pointer-events-none" />
      </div>
    </motion.div>
  );
}
