import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { User, Building2, ArrowRight, Sparkles } from "lucide-react";

function RoleSelection() {
  const navigate = useNavigate();
  const [hoveredRole, setHoveredRole] = useState(null);

  return (
    <div className="min-h-screen relative flex flex-col items-center justify-center overflow-hidden bg-[#F5F2EB] font-sans selection:bg-[#7A1C24]/20">
      
      {/* Warm Savile Row ambient glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 12% 12%, rgba(200, 155, 60, 0.12), transparent 40%), radial-gradient(circle at 88% 88%, rgba(122, 28, 36, 0.08), transparent 38%)",
        }}
      />

      <div className="relative z-10 flex flex-col items-center px-6 text-center max-w-4xl w-full">
        
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FFFDF9] border border-[#E4DEC9] shadow-sm mb-8">
          <Sparkles className="w-4 h-4 text-[#7A1C24]" />
          <span className="text-xs font-bold text-[#1F1618] tracking-wide uppercase">Welcome to PrepVault</span>
        </div>

        <h1 className="text-4xl md:text-5xl font-extrabold text-[#1F1618] mb-4 tracking-tight">
          Choose Your Journey
        </h1>
        <p className="text-[#5C4F51] text-lg max-w-lg mb-12 leading-relaxed">
          Select how you want to use the platform to personalize your experience.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-2xl">
          
          {/* Job Seeker Card */}
          <button
            onClick={() => navigate("/auth")}
            onMouseEnter={() => setHoveredRole('user')}
            onMouseLeave={() => setHoveredRole(null)}
            className={`group relative text-left p-8 rounded-3xl transition-all duration-500 ease-out overflow-hidden
              bg-[#FFFDF9] border shadow-[0_8px_40px_rgba(31,22,24,0.06)]
              ${hoveredRole === 'user' ? 'scale-[1.03] shadow-[0_20px_60px_rgba(122,28,36,0.16)] border-[#7A1C24]' : 'border-[#E4DEC9] hover:border-[#D4B16A]'}`}
          >
            {/* Top accent bar */}
            <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#7A1C24] to-[#C89B3C] opacity-0 transition-opacity duration-500 ${hoveredRole === 'user' ? 'opacity-100' : ''}`} />
            
            {/* Card Hover Background */}
            <div className={`absolute inset-0 bg-gradient-to-br from-[#F8ECEE]/70 via-transparent to-transparent opacity-0 transition-opacity duration-500 ${hoveredRole === 'user' ? 'opacity-100' : ''}`} />
            
            <div className="relative z-10 flex flex-col h-full">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-colors duration-500
                ${hoveredRole === 'user' ? 'bg-[#7A1C24] text-[#FFFDF9] shadow-lg shadow-[#7A1C24]/25' : 'bg-[#F8ECEE] text-[#7A1C24]'}`}>
                <User className="w-7 h-7" />
              </div>
              
              <h3 className="text-2xl font-bold text-[#1F1618] mb-2">Job Seeker</h3>
              <p className="text-[#5C4F51] text-sm leading-relaxed mb-8 flex-grow">
                Build your profile, ace interviews, and land your dream job with AI-powered insights.
              </p>
              
              <div className={`flex items-center gap-2 text-sm font-bold transition-colors duration-300
                ${hoveredRole === 'user' ? 'text-[#7A1C24]' : 'text-[#6E6063] group-hover:text-[#1F1618]'}`}>
                Continue as User
                <ArrowRight className={`w-4 h-4 transition-transform duration-300 ${hoveredRole === 'user' ? 'translate-x-1' : ''}`} />
              </div>
            </div>
          </button>

          {/* Company Card */}
          <button
            onClick={() => navigate("/logincompany")}
            onMouseEnter={() => setHoveredRole('company')}
            onMouseLeave={() => setHoveredRole(null)}
            className={`group relative text-left p-8 rounded-3xl transition-all duration-500 ease-out overflow-hidden
              bg-[#FFFDF9] border shadow-[0_8px_40px_rgba(31,22,24,0.06)]
              ${hoveredRole === 'company' ? 'scale-[1.03] shadow-[0_20px_60px_rgba(200,155,60,0.2)] border-[#C89B3C]' : 'border-[#E4DEC9] hover:border-[#D4B16A]'}`}
          >
            {/* Top accent bar */}
            <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#1F1618] to-[#C89B3C] opacity-0 transition-opacity duration-500 ${hoveredRole === 'company' ? 'opacity-100' : ''}`} />
            
            {/* Card Hover Background */}
            <div className={`absolute inset-0 bg-gradient-to-br from-[#FBF4E2]/70 via-transparent to-transparent opacity-0 transition-opacity duration-500 ${hoveredRole === 'company' ? 'opacity-100' : ''}`} />
            
            <div className="relative z-10 flex flex-col h-full">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-colors duration-500
                ${hoveredRole === 'company' ? 'bg-[#1F1618] text-[#E4B85A] shadow-lg shadow-[#1F1618]/25' : 'bg-[#FBF4E2] text-[#8A6518]'}`}>
                <Building2 className="w-7 h-7" />
              </div>
              
              <h3 className="text-2xl font-bold text-[#1F1618] mb-2">Company</h3>
              <p className="text-[#5C4F51] text-sm leading-relaxed mb-8 flex-grow">
                Post opportunities, discover top talent, and streamline your recruitment process.
              </p>
              
              <div className={`flex items-center gap-2 text-sm font-bold transition-colors duration-300
                ${hoveredRole === 'company' ? 'text-[#8A6518]' : 'text-[#6E6063] group-hover:text-[#1F1618]'}`}>
                Continue as Company
                <ArrowRight className={`w-4 h-4 transition-transform duration-300 ${hoveredRole === 'company' ? 'translate-x-1' : ''}`} />
              </div>
            </div>
          </button>

        </div>

        <button
          onClick={() => navigate("/plslogn")}
          className="mt-12 text-sm font-bold text-gray-400 hover:text-gray-800 transition-colors duration-300 flex items-center gap-2"
        >
          <ArrowRight className="w-4 h-4 rotate-180" />
          Back to Home
        </button>

      </div>
    </div>
  );
}

export default RoleSelection;