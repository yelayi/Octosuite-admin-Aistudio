
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import { Button, Input, Card } from '../components/UI';
import { Eye, EyeOff, Shield, Globe, Lock, Check } from '../components/Icons';
import { useAuth } from '../contexts/AuthContext';
import { useTranslation } from '../contexts/LanguageContext';
import { Checkbox, DsButton, DsInput, IconButton } from '../wc/ds';

const Login: React.FC = () => {
  const { login } = useAuth();
  const { t, language, setLanguage } = useTranslation();
  const [email, setEmail] = useState('d.kohler@io-market.com');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [trustDevice, setTrustDevice] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      login(email);
      setIsLoading(false);
    }, 1200);
  };

  return (
    <div className="min-h-screen w-full bg-[#F4F4F4] dark:bg-[#050505] flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
      
      {/* Background Decor */}
      <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] bg-[#474D22] opacity-5 blur-[120px] rounded-full pointer-events-none"></div>
      
      <div className="absolute top-0 right-0 p-8 z-10">
        <DsButton
          variant="outline"
          size="sm"
          leftIcon={<Globe size={14} />}
          onClick={() => setLanguage(language === 'en' ? 'de' : 'en')}
        >
          {language === 'en' ? 'Deutsch' : 'English'}
        </DsButton>
      </div>

      <div className="w-full max-w-[420px] z-10">
        <div className="flex flex-col items-center mb-10 text-center">
          <div className="w-16 h-16 bg-[#474D22] flex items-center justify-center mb-6 shadow-xl">
             <BrandLogo type="main" size={32} />
          </div>
          <h1 className="text-2xl font-semibold text-[#161616] dark:text-white tracking-tight">
             OctoSuite Enterprise
          </h1>
          <p className="text-sm font-medium text-gray-500 mt-2">Secure Gateway Access</p>
        </div>

        <Card className="p-10 border-t-4 border-t-[#474D22] shadow-xl bg-white dark:bg-[#111111]">
          <div className="mb-8">
             <h2 className="text-xl font-bold text-[#161616] dark:text-white">Sign In</h2>
             <p className="text-sm text-gray-500 mt-1">Enter Credentials</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <DsInput
              label="Corporation ID / email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="name@company.com"
            />

            <div className="space-y-1.5">
              <DsInput
                label="Password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                rightSlot={
                  <IconButton
                    variant="ghost"
                    size="sm"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </IconButton>
                }
              />
              <div className="flex justify-end">
                <DsButton variant="link" size="sm" className="text-[10px]">
                  Forgot?
                </DsButton>
              </div>
            </div>

            <Checkbox id="remember" label="Trust device" checked={trustDevice} onChange={(e) => setTrustDevice(e.target.checked)} />

            <DsButton type="submit" fullWidth size="lg" className="text-xs font-bold mt-4" loading={isLoading} leftIcon={isLoading ? undefined : <Lock size={14} />}>
              {isLoading ? 'AUTHENTICATING...' : 'SECURE LOGIN'}
            </DsButton>
          </form>

          <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-800 text-center">
            <p className="text-xs text-gray-500 font-medium">
              New to Gateway? <Link to="/signup" className="text-[#474D22] dark:text-[#717C26] font-bold underline underline-offset-4">Create Account</Link>
            </p>
          </div>
        </Card>

        <div className="mt-8 flex items-center justify-center gap-2 text-gray-400 dark:text-gray-600 opacity-60">
           <Shield size={12} />
           <span className="text-[10px] font-bold">Encrypted By OctoShield</span>
        </div>
      </div>
    </div>
  );
};

export default Login;
