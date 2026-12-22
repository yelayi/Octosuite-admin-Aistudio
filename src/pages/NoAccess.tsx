import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from '../components/Icons';
import { Button } from '../components/UI';

const NoAccess: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] p-6">
      <div className="max-w-md w-full flex flex-col items-center text-center">
        
        {/* Modern Illustration / Icon container */}
        <div className="relative mb-8 group">
          <div className="absolute inset-0 bg-red-100 dark:bg-red-500/10 rounded-full blur-xl transform group-hover:scale-110 transition-transform duration-500"></div>
          <div className="w-32 h-32 bg-red-50 dark:bg-red-500/10 rounded-full flex items-center justify-center shadow-sm border border-red-100 dark:border-red-500/20 relative z-10 transition-transform duration-500 group-hover:-translate-y-2">
            <ShieldAlert size={56} className="text-red-500 dark:text-red-400 drop-shadow-md" strokeWidth={1.5} />
          </div>
        </div>

        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-3 tracking-tight">
          Access Denied
        </h1>
        
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-10 leading-relaxed max-w-[280px]">
          It looks like you don't have the required permissions to view this page. Please contact your administrator if you believe this is a mistake.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
          <Button 
            variant="outline" 
            className="flex-1 max-w-[160px] h-11 items-center justify-center gap-2 font-medium"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={16} />
            Go Back
          </Button>
          <Button 
            className="flex-1 max-w-[160px] h-11 bg-[#161616] dark:bg-white text-white dark:text-[#161616] hover:bg-gray-800 dark:hover:bg-gray-200 font-medium"
            onClick={() => navigate('/dashboard')}
          >
            Dashboard
          </Button>
        </div>

        <div className="mt-12 text-[10px] font-bold text-gray-400 border-t border-gray-200 dark:border-gray-800 pt-6 w-full max-w-[200px]">
          Error Code: 403
        </div>
      </div>
    </div>
  );
};

export default NoAccess;
