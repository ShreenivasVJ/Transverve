import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, PieChart, Pie, Cell
} from 'recharts';

const dataActivity = [
  { name: 'Mon', translations: 12, chats: 5 },
  { name: 'Tue', translations: 19, chats: 10 },
  { name: 'Wed', translations: 15, chats: 8 },
  { name: 'Thu', translations: 22, chats: 15 },
  { name: 'Fri', translations: 30, chats: 20 },
  { name: 'Sat', translations: 10, chats: 25 },
  { name: 'Sun', translations: 5, chats: 12 },
];

const dataLanguages = [
  { name: 'Spanish', value: 45 },
  { name: 'French', value: 25 },
  { name: 'Japanese', value: 20 },
  { name: 'German', value: 10 },
];

const COLORS = ['#2563EB', '#8B5CF6', '#10B981', '#F59E0B'];

const Dashboard: React.FC = () => {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Activity Overview</h2>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Translations', val: '1,245', color: 'bg-blue-50 text-blue-600' },
          { label: 'Learning Hours', val: '34h', color: 'bg-purple-50 text-purple-600' },
          { label: 'Words Learned', val: '450', color: 'bg-green-50 text-green-600' },
          { label: 'Active Streak', val: '12 Days', color: 'bg-orange-50 text-orange-600' },
        ].map((stat, i) => (
          <div key={i} className={`p-6 rounded-xl border border-slate-100 shadow-sm ${stat.color}`}>
            <div className="text-sm font-medium opacity-80">{stat.label}</div>
            <div className="text-3xl font-bold mt-2">{stat.val}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-700 mb-6">Weekly Activity</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dataActivity}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748B'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748B'}} />
                <Tooltip 
                  contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                />
                <Bar dataKey="translations" fill="#2563EB" radius={[4, 4, 0, 0]} />
                <Bar dataKey="chats" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-700 mb-6">Most Used Languages</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={dataLanguages}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {dataLanguages.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap justify-center gap-4 mt-4">
               {dataLanguages.map((d, i) => (
                  <div key={i} className="flex items-center text-xs text-slate-500">
                     <span className="w-3 h-3 rounded-full mr-1" style={{backgroundColor: COLORS[i]}}></span>
                     {d.name}
                  </div>
               ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
