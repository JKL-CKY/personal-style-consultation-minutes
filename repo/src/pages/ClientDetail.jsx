import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { clientsAPI, consultationsAPI } from '../services/api';
import { ArrowLeft, Calendar, Mail, Phone, User, FileText, Shirt, Palette } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function ClientDetail() {
  const { id } = useParams();
  const [client, setClient] = useState(null);
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('info');

  useEffect(() => {
    loadClientData();
  }, [id]);

  const loadClientData = async () => {
    try {
      const [clientRes, consultationsRes] = await Promise.all([
        clientsAPI.getById(id),
        consultationsAPI.getAll({ client_id: id }),
      ]);

      setClient(clientRes.data);
      setConsultations(consultationsRes.data);
    } catch (error) {
      console.error('Failed to load client data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getLatestReport = () => {
    const analyzedConsultations = consultations.filter(c => c.summary_markdown);
    return analyzedConsultations.length > 0 ? analyzedConsultations[0] : null;
  };

  const getStatusBadge = (status) => {
    const colors = {
      pending: 'bg-gray-100 text-gray-600',
      audio_uploaded: 'bg-blue-100 text-blue-600',
      transcribed: 'bg-purple-100 text-purple-600',
      analyzed: 'bg-green-100 text-green-600',
      completed: 'bg-green-100 text-green-600',
      failed: 'bg-red-100 text-red-600',
    };
    const labels = {
      pending: '待处理',
      audio_uploaded: '音频已上传',
      transcribed: '已转写',
      analyzed: '分析完成',
      completed: '已完成',
      failed: '失败',
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[status] || colors.pending}`}>
        {labels[status] || status}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (!client) {
    return <div className="text-center py-12 text-gray-500">客户不存在</div>;
  }

  const latestReport = getLatestReport();

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Link to="/clients" className="p-2 hover:bg-gray-100 rounded-lg transition-all">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </Link>
        <h1 className="text-2xl font-bold text-gray-800">客户详情</h1>
      </div>

      <div className="card">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="w-20 h-20 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-2xl">
              {client.name.charAt(0)}
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800">{client.name}</h2>
              <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-500">
                <div className="flex items-center space-x-1">
                  <Mail className="w-4 h-4" />
                  <span>{client.email}</span>
                </div>
                {client.phone && (
                  <div className="flex items-center space-x-1">
                    <Phone className="w-4 h-4" />
                    <span>{client.phone}</span>
                  </div>
                )}
                {client.age && <span>年龄：{client.age}岁</span>}
                {client.gender && <span>性别：{client.gender}</span>}
              </div>
            </div>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={() => window.location.href = `/virtual-fitting/${client.id}`}
              className="btn-secondary flex items-center space-x-2"
            >
              <Shirt className="w-4 h-4" />
              <span>虚拟试衣</span>
            </button>
            <button
              onClick={() => {
                if (latestReport) {
                  window.location.href = `/color-palette?season=${latestReport.color_season}`;
                } else {
                  window.location.href = `/color-palette`;
                }
              }}
              className="btn-secondary flex items-center space-x-2"
            >
              <Palette className="w-4 h-4" />
              <span>色彩分析</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-gray-200">
          <div>
            <p className="text-sm text-gray-500">体型</p>
            <p className="font-medium text-gray-800">{client.body_type || '未设置'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">肤色</p>
            <p className="font-medium text-gray-800">{client.skin_tone || '未设置'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">发色</p>
            <p className="font-medium text-gray-800">{client.hair_color || '未设置'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">眼色</p>
            <p className="font-medium text-gray-800">{client.eye_color || '未设置'}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {[
              { id: 'info', label: '基本信息', icon: User },
              { id: 'consultations', label: '咨询记录', icon: Calendar },
              { id: 'report', label: '最新报告', icon: FileText },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 border-b-2 font-medium transition-all ${
                    activeTab === tab.id
                      ? 'border-purple-500 text-purple-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'info' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-gray-800 mb-4">个人信息</h3>
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-500">职业</span>
                    <span className="font-medium">{client.occupation || '未设置'}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-500">注册时间</span>
                    <span className="font-medium">
                      {new Date(client.created_at).toLocaleDateString('zh-CN')}
                    </span>
                  </div>
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-gray-800 mb-4">风格偏好</h3>
                {client.style_preferences && Object.keys(client.style_preferences).length > 0 ? (
                  <div className="space-y-2">
                    {Object.entries(client.style_preferences).map(([key, value]) => (
                      <div key={key} className="flex justify-between py-2 border-b border-gray-100">
                        <span className="text-gray-500">{key}</span>
                        <span className="font-medium">{value}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">暂无风格偏好记录</p>
                )}
              </div>
            </div>
          )}

          {activeTab === 'consultations' && (
            <div className="space-y-3">
              {consultations.length === 0 ? (
                <div className="text-center py-12">
                  <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">暂无咨询记录</p>
                </div>
              ) : (
                consultations.map((consultation) => (
                  <div
                    key={consultation.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-all cursor-pointer"
                    onClick={() => window.location.href = `/consultations/${consultation.id}`}
                  >
                    <div>
                      <p className="font-medium text-gray-800">{consultation.title}</p>
                      <p className="text-sm text-gray-500">
                        {new Date(consultation.created_at).toLocaleString('zh-CN')}
                      </p>
                    </div>
                    <div className="flex items-center space-x-3">
                      {getStatusBadge(consultation.status)}
                      {consultation.color_season && (
                        <span className="px-3 py-1 bg-purple-100 text-purple-600 rounded-full text-xs font-medium">
                          {consultation.color_season}
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'report' && (
            <div>
              {latestReport ? (
                <div className="markdown-content">
                  <ReactMarkdown>{latestReport.summary_markdown}</ReactMarkdown>
                </div>
              ) : (
                <div className="text-center py-12">
                  <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">暂无风格诊断报告</p>
                  <p className="text-sm text-gray-400 mt-1">完成咨询分析后将生成报告</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
