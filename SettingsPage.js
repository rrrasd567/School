import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/context/AuthContext';
import { Database, HardDrive, Info } from 'lucide-react';

const SCHOOL_LOGO = 'https://customer-assets.emergentagent.com/job_school-records-11/artifacts/uqrfabqa_Screenshot%202026-03-18%20195429.png';

const SettingsPage = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-6" data-testid="settings-page">
      <div>
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight mb-2">Settings</h1>
        <p className="text-base text-slate-600">System information and configuration</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Info className="h-5 w-5" />
              Your Account
            </CardTitle>
            <CardDescription>Your account information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-full bg-slate-900 text-white flex items-center justify-center text-2xl font-semibold">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-semibold text-lg text-slate-900">{user?.name}</p>
                <p className="text-sm text-slate-500">{user?.email}</p>
                <p className="text-xs text-slate-400 capitalize mt-1">Role: {user?.role}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              School Information
            </CardTitle>
            <CardDescription>School details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3">
              <img src={SCHOOL_LOGO} alt="School Logo" className="h-12 w-12 object-contain" />
              <div>
                <p className="font-semibold text-slate-900">Vivekanand Vidyapeeth Mahila</p>
                <p className="text-sm text-slate-500">School Management System</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HardDrive className="h-5 w-5" />
            Google Drive Backup (Coming Soon)
          </CardTitle>
          <CardDescription>Automatic backup configuration</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-sm text-slate-700">
              <strong>Note:</strong> Google Drive backup integration is ready for configuration. 
              To enable automatic backups:
            </p>
            <ol className="list-decimal list-inside mt-3 space-y-1 text-sm text-slate-600">
              <li>Set up OAuth credentials in Google Cloud Console</li>
              <li>Add credentials to the system environment</li>
              <li>Configure backup schedule</li>
            </ol>
            <p className="text-sm text-slate-600 mt-3">
              Contact your system administrator to set up Google Drive integration.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="border border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle>System Information</CardTitle>
          <CardDescription>Application details</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-slate-500">Version</p>
              <p className="font-medium text-slate-900">1.0.0</p>
            </div>
            <div>
              <p className="text-slate-500">Database</p>
              <p className="font-medium text-slate-900">MongoDB</p>
            </div>
            <div>
              <p className="text-slate-500">Backend</p>
              <p className="font-medium text-slate-900">FastAPI</p>
            </div>
            <div>
              <p className="text-slate-500">Frontend</p>
              <p className="font-medium text-slate-900">React</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-center gap-3 py-6 opacity-40">
        <img src={SCHOOL_LOGO} alt="" className="h-8 w-8 object-contain" />
        <p className="text-sm text-slate-500">Vivekanand Vidyapeeth Mahila © 2026</p>
      </div>
    </div>
  );
};

export default SettingsPage;
