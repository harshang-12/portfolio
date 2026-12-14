"use client";

import React, { useState } from "react";
import { Mail, Phone, MapPin, Send, CheckCircle2, User, MessageSquare, AlertCircle } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "./SocialIcons";
import { usePortfolio } from "@/context/PortfolioContext";
import { motion, AnimatePresence } from "framer-motion";

export default function Contact() {
  const { portfolioData } = usePortfolio();
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState({ name: "", email: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"idle" | "success">("idle");

  const validate = () => {
    const tempErrors = { name: "", email: "", message: "" };
    let isValid = true;

    if (!formData.name.trim()) {
      tempErrors.name = "Name is required";
      isValid = false;
    }
    if (!formData.email.trim()) {
      tempErrors.email = "Email is required";
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      tempErrors.email = "Email is invalid";
      isValid = false;
    }
    if (!formData.message.trim()) {
      tempErrors.message = "Message is required";
      isValid = false;
    }

    setErrors(tempErrors);
    return isValid;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name as keyof typeof errors]) {
      setErrors({ ...errors, [name]: "" });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setSubmitStatus("success");
        setFormData({ name: "", email: "", message: "" });
      }
    } catch (err) {
      console.warn("Contact query submission failed:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-24 relative overflow-hidden bg-slate-950/20">
      <div className="absolute top-[30%] right-[10%] w-[35rem] h-[35rem] rounded-full bg-primary/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[10%] left-[5%] w-[35rem] h-[35rem] rounded-full bg-secondary/5 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-primary mb-3">
            Get In Touch
          </h2>
          <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Let&apos;s Build Something Together
          </h3>
          <div className="w-12 h-1 bg-gradient-to-r from-primary to-secondary mx-auto mt-4 rounded-full" />
          <p className="mt-4 text-slate-400 text-base sm:text-lg">
            Have a project in mind or looking for a developer to join your engineering team? Shoot me a message!
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Contact Details Panel */}
          <div className="lg:col-span-5 flex flex-col justify-between glass border-white/5 rounded-3xl p-6 sm:p-8 bg-slate-950/40">
            <div>
              <h4 className="text-xl font-bold text-white mb-3">Collaboration Info</h4>
              <p className="text-slate-400 text-sm leading-relaxed mb-8">
                I am interested in freelance opportunities, open source contributions, and full-time MERN Stack/Next.js roles. Let&apos;s talk!
              </p>

              {/* Specific info rows */}
              <div className="space-y-6">
                <a
                  href={`mailto:${portfolioData.personalInfo.email}`}
                  className="flex items-center space-x-4 p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-primary/20 hover:bg-slate-950/70 transition-all duration-300 group"
                >
                  <div className="p-3 bg-white/5 rounded-xl border border-white/5 text-slate-400 group-hover:text-primary transition-colors">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider">Email Address</span>
                    <span className="text-sm font-semibold text-white group-hover:text-primary transition-colors">{portfolioData.personalInfo.email}</span>
                  </div>
                </a>

                <div className="flex items-center space-x-4 p-4 rounded-2xl bg-white/5 border border-white/5">
                  <div className="p-3 bg-white/5 rounded-xl border border-white/5 text-slate-400">
                    <Phone className="h-5 w-5 text-indigo-400" />
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider">Phone Number</span>
                    <span className="text-sm font-semibold text-white">{portfolioData.personalInfo.phone}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-4 p-4 rounded-2xl bg-white/5 border border-white/5">
                  <div className="p-3 bg-white/5 rounded-xl border border-white/5 text-slate-400">
                    <MapPin className="h-5 w-5 text-secondary" />
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider">Location</span>
                    <span className="text-sm font-semibold text-white">{portfolioData.personalInfo.location}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Social icons row */}
            <div className="mt-12 pt-6 border-t border-white/5">
              <h5 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Connect Online</h5>
              <div className="flex gap-4">
                <a
                  href={portfolioData.personalInfo.github}
                  className="p-3 bg-white/5 hover:bg-primary/20 hover:text-white rounded-xl border border-white/5 text-slate-400 transition-colors"
                  aria-label="GitHub Profile"
                >
                  <GithubIcon className="h-5 w-5" />
                </a>
                <a
                  href={portfolioData.personalInfo.linkedin}
                  className="p-3 bg-white/5 hover:bg-primary/20 hover:text-white rounded-xl border border-white/5 text-slate-400 transition-colors"
                  aria-label="LinkedIn Profile"
                >
                  <LinkedinIcon className="h-5 w-5" />
                </a>
              </div>
            </div>

          </div>

          {/* Form Panel */}
          <div className="lg:col-span-7 glass border border-white/5 rounded-3xl p-6 sm:p-8 bg-slate-950/40 relative">
            <AnimatePresence mode="wait">
              {submitStatus === "idle" ? (
                <motion.form
                  key="contact-form"
                  onSubmit={handleSubmit}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-6"
                >
                  {/* Name Input */}
                  <div className="relative">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                      Your Name
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                        <User className="h-4 w-4" />
                      </span>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className={`w-full pl-10 pr-4 py-3 rounded-xl bg-slate-900/60 border text-white text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-colors ${
                          errors.name ? "border-red-500/50 focus:ring-red-500" : "border-white/5"
                        }`}
                        placeholder="John Doe"
                      />
                    </div>
                    {errors.name && (
                      <p className="mt-1.5 flex items-center gap-1 text-xs text-red-400">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {errors.name}
                      </p>
                    )}
                  </div>

                  {/* Email Input */}
                  <div className="relative">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                      Email Address
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                        <Mail className="h-4 w-4" />
                      </span>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className={`w-full pl-10 pr-4 py-3 rounded-xl bg-slate-900/60 border text-white text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-colors ${
                          errors.email ? "border-red-500/50 focus:ring-red-500" : "border-white/5"
                        }`}
                        placeholder="john@example.com"
                      />
                    </div>
                    {errors.email && (
                      <p className="mt-1.5 flex items-center gap-1 text-xs text-red-400">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {errors.email}
                      </p>
                    )}
                  </div>

                  {/* Message Input */}
                  <div className="relative">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                      Message
                    </label>
                    <div className="relative">
                      <span className="absolute top-3.5 left-3.5 text-slate-500">
                        <MessageSquare className="h-4 w-4" />
                      </span>
                      <textarea
                        name="message"
                        value={formData.message}
                        onChange={handleInputChange}
                        rows={5}
                        className={`w-full pl-10 pr-4 py-3 rounded-xl bg-slate-900/60 border text-white text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-colors resize-none ${
                          errors.message ? "border-red-500/50 focus:ring-red-500" : "border-white/5"
                        }`}
                        placeholder="I'd love to chat about a new project..."
                      />
                    </div>
                    {errors.message && (
                      <p className="mt-1.5 flex items-center gap-1 text-xs text-red-400">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {errors.message}
                      </p>
                    )}
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-primary to-secondary hover:from-primary/95 hover:to-secondary/95 text-white font-semibold text-sm transition-all duration-300 shadow-md hover:shadow-lg hover:shadow-primary/20 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Sending Message...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        <span>Send Message</span>
                      </>
                    )}
                  </button>
                </motion.form>
              ) : (
                <motion.div
                  key="success-card"
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  className="h-full min-h-[350px] flex flex-col items-center justify-center text-center p-6"
                >
                  <div className="h-16 w-16 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mb-6">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h4 className="text-2xl font-bold text-white mb-2">Message Sent!</h4>
                  <p className="text-slate-400 text-sm max-w-sm leading-relaxed">
                    Thank you for reaching out. Your message has been received, and I will get back to you shortly.
                  </p>
                  <button
                    onClick={() => setSubmitStatus("idle")}
                    className="mt-8 px-6 py-2.5 rounded-xl border border-white/5 hover:border-white/10 bg-white/5 hover:bg-white/10 text-white text-xs font-semibold uppercase tracking-wider transition-all"
                  >
                    Send Another Message
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>

      </div>
    </section>
  );
}
