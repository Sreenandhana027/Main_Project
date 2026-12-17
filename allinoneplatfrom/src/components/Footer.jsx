import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUp, ArrowUpRight, ChevronDown, Mail, ShieldCheck } from "lucide-react";
import BrandLogo from "./BrandLogo";

const Footer = () => {
    const navigate = useNavigate();
    const currentYear = new Date().getFullYear();
    const [openSection, setOpenSection] = useState("");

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
        <footer className="bg-[#FFFDF9] border-t border-[#E4DEC9] text-[#5C4F51] w-full mt-10 sm:mt-16">
            <div className="w-full px-4 sm:px-8 lg:px-12 py-6 sm:py-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-10 pb-5 sm:pb-8 border-b border-[#EFE9DC]">
                    {/* Brand & Mission (concise on mobile, full on sm+) */}
                    <div className="lg:col-span-4 space-y-2.5 sm:space-y-4">
                        <div className="flex items-center justify-between gap-3 sm:block">
                            <button
                                type="button"
                                onClick={() => go(isLoggedIn ? "/home" : "/")}
                                className="inline-flex items-center bg-transparent border-none p-0 cursor-pointer focus:outline-none"
                            >
                                <BrandLogo
                                    size={32}
                                    useUserProfile={false}
                                    textClassName="text-lg sm:text-xl font-bold tracking-tight text-[#1F1618]"
                                    accentClassName="text-[#7A1C24]"
                                />
                            </button>

                            <button
                                type="button"
                                onClick={() => go("/contact")}
                                className="sm:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#F5F2EB] border border-[#E4DEC9] text-[11px] font-medium text-[#1F1618] hover:text-[#7A1C24] transition-colors cursor-pointer"
                            >
                                <Mail className="w-3 h-3 text-[#7A1C24]" />
                                Support
                            </button>
                        </div>

                        <p className="hidden sm:block text-sm text-[#6E6063] leading-relaxed max-w-sm">
                            Your unified career ecosystem—prepare for interviews, sharpen aptitude, discover verified jobs, and track every application in one place.
                        </p>

                        <div className="hidden sm:flex flex-wrap items-center gap-3 pt-1">
                            <button
                                type="button"
                                onClick={() => go("/contact")}
                                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#F5F2EB] hover:bg-[#F8ECEE] border border-[#E4DEC9] hover:border-[#E8C9CE] text-xs font-medium text-[#1F1618] hover:text-[#7A1C24] transition-colors cursor-pointer"
                            >
                                <Mail className="w-3.5 h-3.5 text-[#7A1C24]" />
                                support@prepvault.com
                            </button>
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#FBF4E2] border border-[#E9D7AA] text-[11px] font-semibold text-[#8A6518]">
                                <ShieldCheck className="w-3.5 h-3.5 text-[#C89B3C]" />
                                Verified Platform
                            </span>
                        </div>
                    </div>

                    {/* Navigation Columns (Compact collapsed accordions on Mobile, 3-Column Grid on Tablet/Desktop) */}
                    <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-8">
                        {sections.map((section) => {
                            const isOpen = openSection === section.title;
                            return (
                                <div
                                    key={section.title}
                                    className="border border-[#EFE9DC] sm:border-none rounded-xl sm:rounded-none px-3.5 py-2.5 sm:p-0 bg-[#F5F2EB]/60 sm:bg-transparent"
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
                                        <h4 className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#1F1618]">
                                            {section.title}
                                        </h4>
                                        <ChevronDown
                                            className={`w-4 h-4 text-[#8C7B7E] sm:hidden transition-transform ${
                                                isOpen ? "rotate-180 text-[#7A1C24]" : ""
                                            }`}
                                        />
                                    </button>

                                    <ul
                                        className={`${
                                            isOpen ? "grid grid-cols-2 gap-x-4 gap-y-2 mt-2.5 pt-2.5 border-t border-[#E4DEC9]" : "hidden"
                                        } sm:block sm:space-y-2.5 sm:mt-3.5 sm:pt-0 sm:border-none list-none p-0 m-0`}
                                    >
                                        {section.links.map((link) => (
                                            <li key={link.name}>
                                                <button
                                                    type="button"
                                                    onClick={() => go(link.path)}
                                                    className="group inline-flex items-center gap-1 bg-transparent border-none p-0 text-xs sm:text-sm text-[#5C4F51] hover:text-[#7A1C24] transition-colors cursor-pointer text-left"
                                                >
                                                    <span>{link.name}</span>
                                                    <ArrowUpRight className="w-3.5 h-3.5 opacity-0 -translate-x-0.5 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-[#7A1C24] hidden sm:inline" />
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Bottom Bar (Minimal single row on Mobile) */}
                <div className="pt-4 sm:pt-6 flex items-center justify-between gap-3 text-xs text-[#6E6063]">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                        <p className="font-medium text-[#1F1618]">
                            © {currentYear} PrepVault.
                            <span className="hidden sm:inline"> All rights reserved.</span>
                        </p>
                        <span className="hidden sm:inline text-[#D8CEB8]">·</span>
                        <span className="hidden sm:inline-flex items-center gap-1.5 text-[#5C4F51]">
                            <span className="w-2 h-2 rounded-full bg-[#C89B3C]" />
                            All systems operational
                        </span>
                    </div>

                    <div className="flex items-center gap-3 sm:gap-4">
                        <button
                            type="button"
                            onClick={() => go("/about")}
                            className="hidden sm:inline bg-transparent border-none p-0 text-xs font-medium text-[#5C4F51] hover:text-[#7A1C24] transition-colors cursor-pointer"
                        >
                            About
                        </button>
                        <button
                            type="button"
                            onClick={() => go("/contact")}
                            className="hidden sm:inline bg-transparent border-none p-0 text-xs font-medium text-[#5C4F51] hover:text-[#7A1C24] transition-colors cursor-pointer"
                        >
                            Help & Support
                        </button>
                        <button
                            type="button"
                            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                            aria-label="Back to top"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F5F2EB] hover:bg-[#EFE9DC] border border-[#E4DEC9] text-xs font-medium text-[#1F1618] transition-colors cursor-pointer"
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
