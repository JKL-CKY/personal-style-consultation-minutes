import { useState, useEffect } from 'react';
import { clientsAPI, consultationsAPI } from '../services/api';
import { Users, Calendar, Palette, TrendingUp, Clock, CheckCircle, AlertCircle } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalClients: 0,
    totalConsultations: 0,
    pendingAnalysis: 0,
    completed: 0,
  });
  const [recentConsultations, setRecentConsultations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [clientsRes, consultationsRes] = await Promise.all([
        clientsAPI.getAll(),
        consultationsAPI.getAll(),
      ]);

      const consultations = consultationsRes.data;
      setStats({
        totalClients: clientsRes.data.length,
        totalConsultations: consultations.length,
        pendingAnalysis: consultations.filter(c => c.status === 'transcribed' || c.status === 'audio_uploaded').length,
        completed: consultations.filter(c => c.status === 'completed' || c.status === 'email_sent').length,
      });

      setRecentConsultations(consultations.slice(0, 5));
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      pending: { color: 'bg-gray-100 text-gray-600', icon: Clock, label: '待处理' },
      audio_uploaded: { color: 'bg-blue-100 text-blue-600', icon: Clock, label: '音频已上传' },
      transcribing: { color: 'bg-yellow-100 text-yellow-600', icon: Clock, label: '转写中' },
      transcribed: { color: 'bg-purple-100 text-purple-600', icon: Clock, label: '已转写' },
      analyzing: { color: 'bg-orange-100 text-orange-600', icon: Clock, label: '分析中' },
      analyzed: { color: 'bg-green-100 text-green-600', icon: CheckCircle, label: '分析完成' },
      email_sent: { color: 'bg-blue-100 text-blue-600', icon: CheckCircle, label: '邮件已发送' },
      completed: { color: 'bg-green-100 text-green-600', icon: CheckCircle, label: '已完成' },
      failed: { color: 'bg-red-100 text-red-600', icon: AlertCircle, label: '失败' },
    };

    const config = statusMap[status] || statusMap.pending;
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${config.color}`}>
        <Icon className="w-3 h-3" />
        <span>{config.label}</span>
      </span>
    );
  };

  const statCards = [
    { label: '总客户数', value: stats.totalClients, icon: Users, color: 'from-blue-500 to-blue-600' },
    { label: '咨询次数', value: stats.totalConsultations, icon: Calendar, color: 'from-purple-500 to-purple-600' },
    { label: '待分析', value: stats.pendingAnalysis, icon: Clock, color: 'from-orange-500 to-orange-600' },
    { label: '已完成', value: stats.completed, icon: CheckCircle, color: 'from-green-500 to-green-600' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">仪表盘</h1>
        <div className="text-sm text-gray-500">
          {new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div key={index} className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{card.label}</p>
                  <p className="text-3xl font-bold text-gray-800 mt-1">{card.value}</p>
                </div>
                <div className={`w-12 h-12 bg-gradient-to-r ${card.color} rounded-xl flex items-center justify-center`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">最近咨询</h2>
          <div className="space-y-3">
            {recentConsultations.length === 0 ? (
              <p className="text-gray-500 text-center py-8">暂无咨询记录</p>
            ) : (
              recentConsultations.map((consultation) => (
                <div
                  key={consultation.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-all"
                >
                  <div>
                    <p className="font-medium text-gray-800">{consultation.title}</p>
                    <p className="text-sm text-gray-500">
                      {new Date(consultation.created_at).toLocaleDateString('zh-CN')}
                    </p>
                  </div>
                  {getStatusBadge(consultation.status)}
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">快速操作</h2>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => window.location.href = '/clients'}
              className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl hover:from-blue-100 hover:to-blue-200 transition-all text-left"
            >
              <Users className="w-8 h-8 text-blue-600 mb-2" />
              <p className="font-medium text-gray-800">客户管理</p>
              <p className="text-xs text-gray-500">添加和管理客户</p>
            </button>
            <button
              onClick={() => window.location.href = '/consultations'}
              className="p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl hover:from-purple-100 hover:to-purple-200 transition-all text-left"
            >
              <Calendar className="w-8 h-8 text-purple-600 mb-2" />
              <p className="font-medium text-gray-800">咨询记录</p>
              <p className="text-xs text-gray-500">查看和处理咨询</p>
            </button>
            <button
              onClick={() => window.location.href = '/virtual-fitting'}
              className="p-4 bg-gradient-to-br from-pink-50 to-pink-100 rounded-xl hover:from-pink-100 hover:to-pink-200 transition-all text-left"
            >
              <TrendingUp className="w-8 h-8 text-pink-600 mb-2" />
              <p className="font-medium text-gray-800">虚拟试衣</p>
              <p className="text-xs text-gray-500">在线搭配预览</p>
            </button>
            <button
              onClick={() => window.location.href = '/color-palette'}
              className="p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-xl hover:from-green-100 hover:to-green-200 transition-all text-left"
            >
              <Palette className="w-8 h-8 text-green-600 mb-2" />
              <p className="font-medium text-gray-800">色彩分析</p>
              <p className="text-xs text-gray-500">查看色板建议</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
