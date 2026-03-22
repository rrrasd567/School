import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, DollarSign, FileText, TrendingUp } from 'lucide-react';
import api from '@/lib/api';
import { toast } from 'sonner';
import { APP_CONFIG } from '@/lib/constants';



const DashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const response = await api.get('/stats/dashboard');
      setStats(response.data);
    } catch (error) {
      toast.error('Failed to load dashboard stats');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900"></div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Students',
      value: stats?.total_students || 0,
      icon: Users,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      testId: 'stat-total-students'
    },
    {
      title: 'Total Collected',
      value: `₹${stats?.total_collected?.toLocaleString() || 0}`,
      icon: DollarSign,
      color: 'text-green-600',
      bg: 'bg-green-50',
      testId: 'stat-total-collected'
    },
    {
      title: 'Pending Fees',
      value: `₹${stats?.total_pending?.toLocaleString() || 0}`,
      icon: TrendingUp,
      color: 'text-orange-600',
      bg: 'bg-orange-50',
      testId: 'stat-pending-fees'
    },
    {
      title: 'Fee Records',
      value: stats?.total_fees || 0,
      icon: FileText,
      color: 'text-purple-600',
      bg: 'bg-purple-50',
      testId: 'stat-fee-records'
    },
  ];

  return (
    <div className="space-y-8" data-testid="dashboard-page">
      <div>
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight mb-2">Dashboard</h1>
        <p className="text-base text-slate-600">Overview of your school management system</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title} className="border border-slate-200 shadow-sm hover:border-slate-300 transition-colors" data-testid={stat.testId}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-wider font-medium text-slate-500 mb-2">
                      {stat.title}
                    </p>
                    <p className="text-3xl font-bold text-slate-900">{stat.value}</p>
                  </div>
                  <div className={`${stat.bg} p-3 rounded-xl`}>
                    <Icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent Students */}
      <Card className="border border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-2xl">Recent Students</CardTitle>
          <CardDescription>Recently enrolled students in the system</CardDescription>
        </CardHeader>
        <CardContent>
          {stats?.recent_students?.length > 0 ? (
            <div className="space-y-3">
              {stats.recent_students.map((student) => (
                <div
                  key={student.id}
                  data-testid={`recent-student-${student.id}`}
                  className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-slate-900 text-white flex items-center justify-center font-semibold">
                      {student.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">{student.name}</p>
                      <p className="text-sm text-slate-500">Class {student.class_name}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Enrolled</p>
                    <p className="text-sm font-medium text-slate-700">{student.enrollment_date}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-slate-500 py-8">No students enrolled yet</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default DashboardPage;
