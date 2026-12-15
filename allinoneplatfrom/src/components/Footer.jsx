import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUp, ArrowUpRight, ChevronDown, Mail, ShieldCheck } from "lucide-react";
import BrandLogo from "./BrandLogo";

const Footer = () => {
    const navigate = useNavigate();
    const currentYear = new Date().getFullYear();
    const [openSection, setOpenSection] = useState("Career & Jobs");

    const isLoggedIn = !!(
        localStorage.getItem("userToken") ||
        localStorage.getItem("companyToken")
    );

    const go = (path) => {
        const publicRoutes = [
            "/",
            "/intro",
            "/about",
            "/contact",
            "/plslogn",
            "/auth",
            "/role",
            "/logincompany",
        ];
        if (publicRoutes.includes(path) || isLoggedIn) {
            navigate(path);
            window.scrollTo(0, 0);
        } else {
            navigate("/plslogn");
        }
    };

    const sections = [
        {
            title: "Career & Jobs",
            links: [
                { name: "Career Hub", path: "/jobhome" },
                { name: "Open Vacancies", path: "/jobs" },
                { name: "Applied Jobs", path: "/my-application" },
                { name: "Company Portal", path: "/logincompany" },
            ],
        },
        {
            title: "Preparation & Store",
            links: [
                { name: "Interview Prep", path: "/inter" },
                { name: "Aptitude Tests", path: "/aptitude" },
                { name: "Video Learning", path: "/mainvdo" },
                { name: "PrepVault Store", path: "/shopping" },
            ],
        },
        {
            title: "Account & Support",
            links: [
                { name: "Account Settings", path: "/Usersettings" },
                { name: "Notifications", path: "/notifications" },
                { name: "Career Tips", path: "/tips" },
                { name: "Contact Us", path: "/contact" },
            ],
        },
    ];

    return (
        <footer className="bg-white border-t border-slate-200 text-slate-600 w-full mt-auto">
            <div className="w-full px-4 sm:px-8 lg:px-12 py-8 sm:py-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 pb-6 sm:pb-8 border-b border-slate-100">
                    {/* Brand & Mission */}
                    <div className="lg:col-span-4 space-y-3 sm:space-y-4">
                        <button
                            type="button"
                            onClick={() => go(isLoggedIn ? "/home" : "/")}
                            className="inline-flex items-center bg-transparent border-none p-0 cursor-pointer focus:outline-none"
                        >
                            <BrandLogo
                                size={34}
                                useUserProfile={false}
                                textClassName="text-xl font-bold tracking-tight text-slate-900"
                                accentClassName="text-teal-600"
                            />
                        </button>

                        <p className="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-sm">
                            Your unified career ecosystem—prepare for interviews, sharpen aptitude, discover verified jobs, and track every application in one place.
                        </p>

                        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
                            <button
                                type="button"
                                onClick={() => go("/contact")}
                                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-teal-50 border border-slate-200 hover:border-teal-200 text-xs font-medium text-slate-700 hover:text-teal-700 transition-colors cursor-pointer"
                            >
                                <Mail className="w-3.5 h-3.5 text-teal-600" />
                                support@prepvault.com
                            </button>
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200/80 text-[11px] font-semibold text-emerald-700">
                                <ShieldCheck className="w-3.5 h-3.5" />
                                Verified Platform
                            </span>
                        </div>
                    </div>

                    {/* Navigation Columns (Accordion on Mobile, 3-Column Grid on Tablet/Desktop) */}
                    <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-8">
                        {sections.map((section) => {
                            const isOpen = openSection === section.title;
                            return (
                                <div
                                    key={section.title}
                                    className="border border-slate-100 sm:border-none rounded-xl sm:rounded-none px-3.5 py-2.5 sm:p-0 bg-slate-50/50 sm:bg-transparent"
                                >
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setOpenSection((prev) =>
                                                prev === section.title ? "" : section.title
                                            )
                                        }
                                        className="w-full flex items-center justify-between sm:pointer-events-none bg-transparent border-none p-0 text-left"
                                    >
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                                            {section.title}
                                        </h4>
                                        <ChevronDown
                                            className={`w-4 h-4 text-slate-400 sm:hidden transition-transform ${
                                                isOpen ? "rotate-180 text-teal-600" : ""
                                            }`}
                                        />
                                    </button>

                                    <ul
                                        className={`${
                                            isOpen ? "grid grid-cols-2 gap-x-4 gap-y-2.5 mt-3 pt-2.5 border-t border-slate-200/70" : "hidden"
                                        } sm:block sm:space-y-2.5 sm:mt-3.5 sm:pt-0 sm:border-none list-none p-0 m-0`}
                                    >
                                        {section.links.map((link) => (
                                            <li key={link.name}>
                                                <button
                                                    type="button"
                                                    onClick={() => go(link.path)}
                                                    className="group inline-flex items-center gap-1 bg-transparent border-none p-0 text-xs sm:text-sm text-slate-500 hover:text-teal-700 transition-colors cursor-pointer text-left"
                                                >
                                                    <span>{link.name}</span>
                                                    <ArrowUpRight className="w-3.5 h-3.5 opacity-0 -translate-x-0.5 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-teal-600 hidden sm:inline" />
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="pt-5 sm:pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 text-xs text-slate-500">
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1">
                        <p className="font-medium text-slate-600">
                            © {currentYear} PrepVault. All rights reserved.
                        </p>
                        <span className="hidden sm:inline text-slate-300">·</span>
                        <span className="inline-flex items-center gap-1.5 text-slate-500">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            All systems operational
                        </span>
                    </div>

                    <div className="flex items-center gap-4">
                        <button
                            type="button"
                            onClick={() => go("/about")}
                            className="bg-transparent border-none p-0 text-xs font-medium text-slate-500 hover:text-teal-700 transition-colors cursor-pointer"
                        >
                            About
                        </button>
                        <button
                            type="button"
                            onClick={() => go("/contact")}
                            className="bg-transparent border-none p-0 text-xs font-medium text-slate-500 hover:text-teal-700 transition-colors cursor-pointer"
                        >
                            Help & Support
                        </button>
                        <button
                            type="button"
                            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                            aria-label="Back to top"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                        >
                            <span>Top</span>
                            <ArrowUp className="w-3 h-3" />
                        </button>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
