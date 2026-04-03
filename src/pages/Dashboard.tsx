import React from 'react';
import Card from '../components/ui/Card';
import { 
  Users, 
  GraduationCap, 
  CalendarCheck, 
  TrendingUp,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';


const Dashboard: React.FC = () => {
  const stats = [
    { label: 'Total Students', value: '1,248', icon: GraduationCap, color: 'text-primary-blue', bg: 'bg-blue-100' },
    { label: 'Active Teachers', value: '86', icon: Users, color: 'text-success', bg: 'bg-green-100' },
    { label: 'Attendance Rate', value: '94.2%', icon: CalendarCheck, color: 'text-info', bg: 'bg-blue-50' },
    { label: 'Avg Performance', value: '78%', icon: TrendingUp, color: 'text-warning', bg: 'bg-orange-100' },
  ];

  const recentActivities = [
    { id: 1, type: 'attendance', message: 'Grade 10-A Attendance marked by Mrs. Sharma', time: '10 mins ago' },
    { id: 2, type: 'grade', message: 'Mathematics Mid-term results uploaded', time: '1 hour ago' },
    { id: 3, type: 'alert', message: 'Low attendance alert for 12 students in Grade 11', time: '2 hours ago', urgent: true },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primary-navy">Institutional Dashboard</h1>
          <p className="text-neutral-gray-700">Welcome back, Administrator. Here's what's happening today.</p>
        </div>
        <div className="mt-4 md:mt-0">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-primary-blue bg-opacity-10 text-primary-blue border border-primary-blue border-opacity-20">
            Term 1: 2026-27
          </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white p-6 rounded-md shadow-sm border border-neutral-gray-300 flex items-center">
            <div className={`p-3 rounded-sm ${stat.bg} ${stat.color} mr-4`}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="text-xs font-semibold text-neutral-gray-500 uppercase tracking-wider">{stat.label}</p>
              <p className="text-2xl font-bold text-primary-navy">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart Area Placeholder */}
        <Card title="Attendance Overview" className="lg:col-span-2 min-h-[300px] flex flex-col">
          <div className="flex-1 flex items-center justify-center border-2 border-dashed border-neutral-gray-300 rounded-sm bg-neutral-gray-100 m-4">
            <div className="text-center text-neutral-gray-500 p-8">
              <TrendingUp size={48} className="mx-auto mb-4 opacity-20" />
              <p className="font-medium text-lg">Performance Analytics Chart</p>
              <p className="text-sm">Real-time data visualization placeholder</p>
            </div>
          </div>
        </Card>

        {/* Activity Sidebar */}
        <Card title="Recent Activity">
          <div className="flow-root">
            <ul className="-mb-8">
              {recentActivities.map((activity, idx) => (
                <li key={activity.id}>
                  <div className="relative pb-8">
                    {idx !== recentActivities.length - 1 ? (
                      <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-neutral-gray-300" aria-hidden="true" />
                    ) : null}
                    <div className="relative flex space-x-3">
                      <div>
                        <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white ${activity.urgent ? 'bg-error text-white' : 'bg-primary-blue text-white'}`}>
                          {activity.type === 'alert' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
                        </span>
                      </div>
                      <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                        <div>
                          <p className="text-sm text-neutral-gray-900">{activity.message}</p>
                        </div>
                        <div className="whitespace-nowrap text-right text-xs text-neutral-gray-500">
                          <time>{activity.time}</time>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
