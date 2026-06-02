import { useState, useEffect } from 'react';
import { consultationsAPI, clientsAPI } from '../services/api';
import { Plus, Search, Clock, Upload, Mic, Brain, Send, FileText, AlertCircle, CheckCircle } from 'lucide-react';

export default function Consultations() {
  const [consultations, setConsultations] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [processingId, setProcessingId] = useState(null);
  const [newConsultation, setNewConsultation] = useState({
    client_id: '',
    consultant_id: '1',
    title: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [consultationsRes, clientsRes] = await Promise.all([
        consultationsAPI.getAll(),
        clientsAPI.getAll(),
      ]);
      setConsultations(consultationsRes.data);
      setClients(clientsRes.data);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await consultationsAPI.create({
        ...newConsultation,
        consultant_id: parseInt(newConsultation.consultant_id),
        client_id: parseInt(newConsultation.client_id),
      });
      loadData();
      setShowCreateModal(false);
      setNewConsultation({ client_id: '', consultant_id: '1', title: '' });
    } catch (error) {
      console.error('Failed to create consultation:', error);
    }
  };

  const handleFileUpload = async (consultationId, file) => {
    try {
      setProcessingId(consultationId);
      await consultationsAPI.uploadAudio(consultationId, file);
      loadData();
    } catch (error) {
      console.error('Failed to upload audio:', error);
    } finally {
      setProcessingId(null);
    }
  };

  const handleProcessFull = async (consultationId) => {
    try {
      setProcessingId(consultationId);
      await consultationsAPI.processFull(consultationId);
      setTimeout(loadData, 2000);
    } catch (error) {
      console.error('Failed to process:', error);
    } finally {
      setProcessingId(null);
    }
  };

  const handleSendEmail = async (consultationId) => {
    try {
      setProcessingId(consultationId);
      await consultationsAPI.sendEmail(consultationId);
      loadData();
    } catch (error) {
      console.error('Failed to send email:', error);
    } finally {
      setProcessingId(null);
    }
  };

  const getStatusConfig = (status) => {
    const configs = {
      pending: { color: 'bg-gray-100 text-gray-600', icon: Clock, label: '待处理', step: 0 },
      audio_uploaded: { color: 'bg-blue-100 text-blue-600', icon: Upload, label: '音频已上传', step: 1 },
      transcribing: { color: 'bg-yellow-100 text-yellow-600', icon: Mic, label: '转写中', step: 2 },
      transcribed: { color: 'bg-purple-100 text-purple-600', icon: FileText, label: '已转写', step: 2 },
      analyzing: { color: 'bg-orange-100 text-orange-600', icon: Brain, label: '分析中', step: 3 },
      analyzed: { color: 'bg-green-100 text-green-600', icon: CheckCircle, label: '分析完成', step: 3 },
      email_sent: { color: 'bg-blue-100 text-blue-600', icon: Send, label: '邮件已发送', step: 4 },
      completed: { color: 'bg-green-100 text-green-600', icon: CheckCircle, label: '已完成', step: 4 },
      failed: { color: 'bg-red-100 text-red-600', icon: AlertCircle, label: '失败', step: -1 },
    };
    return configs[status] || configs.pending;
  };

  const getClientName = (clientId) => {
    const client = clients.find(c => c.id === clientId);
    return client?.name || '未知客户';
  };

  const filteredConsultations = consultations.filter(
    (c) =>
      c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getClientName(c.client_id).toLowerCase().includes(searchTerm.toLowerCase())
  );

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
        <h1 className="text-2xl font-bold text-gray-800">咨询记录</h1>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>新建咨询</span>
        </button>
      </div>

      <div className="card">
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="搜索咨询标题或客户名称..."
            className="input-field pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {filteredConsultations.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">暂无咨询记录</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredConsultations.map((consultation) => {
              const statusConfig = getStatusConfig(consultation.status);
              const StatusIcon = statusConfig.icon;
              const isProcessing = processingId === consultation.id;

              return (
                <div
                  key={consultation.id}
                  className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-all"
                >
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="font-semibold text-gray-800">{consultation.title}</h3>
                        <span className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${statusConfig.color}`}>
                          <StatusIcon className="w-3 h-3" />
                          <span>{statusConfig.label}</span>
                        </span>
                        {consultation.color_season && (
                          <span className="px-2 py-1 bg-purple-100 text-purple-600 rounded-full text-xs font-medium">
                            {consultation.color_season}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                        <span>客户：{getClientName(consultation.client_id)}</span>
                        <span>{new Date(consultation.created_at).toLocaleString('zh-CN')}</span>
                      </div>

                      <div className="mt-4 flex items-center space-x-2">
                        {[
                          { step: 1, label: '上传', icon: Upload },
                          { step: 2, label: '转写', icon: Mic },
                          { step: 3, label: '分析', icon: Brain },
                          { step: 4, label: '完成', icon: CheckCircle },
                        ].map((step) => {
                          const StepIcon = step.icon;
                          const isCompleted = statusConfig.step >= step.step;
                          return (
                            <div key={step.step} className="flex items-center">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                isCompleted
                                  ? 'bg-green-100 text-green-600'
                                  : 'bg-gray-100 text-gray-400'
                              }`}>
                                <StepIcon className="w-4 h-4" />
                              </div>
                              {step.step < 4 && (
                                <div className={`w-12 h-0.5 ${
                                  isCompleted && statusConfig.step > step.step
                                    ? 'bg-green-400'
                                    : 'bg-gray-200'
                                }`} />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {consultation.status === 'pending' && (
                        <label className="btn-secondary flex items-center space-x-2 cursor-pointer">
                          <Upload className="w-4 h-4" />
                          <span>上传音频</span>
                          <input
                            type="file"
                            accept="audio/*"
                            className="hidden"
                            disabled={isProcessing}
                            onChange={(e) => {
                              if (e.target.files[0]) {
                                handleFileUpload(consultation.id, e.target.files[0]);
                              }
                            }}
                          />
                        </label>
                      )}

                      {consultation.status === 'audio_uploaded' && (
                        <button
                          onClick={() => handleProcessFull(consultation.id)}
                          disabled={isProcessing}
                          className="btn-primary flex items-center space-x-2 disabled:opacity-50"
                        >
                          {isProcessing ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                          ) : (
                            <Brain className="w-4 h-4" />
                          )}
                          <span>{isProcessing ? '处理中...' : '一键处理'}</span>
                        </button>
                      )}

                      {consultation.status === 'transcribed' && (
                        <button
                          onClick={() => handleProcessFull(consultation.id)}
                          disabled={isProcessing}
                          className="btn-primary flex items-center space-x-2 disabled:opacity-50"
                        >
                          <Brain className="w-4 h-4" />
                          <span>AI分析</span>
                        </button>
                      )}

                      {consultation.status === 'analyzed' && (
                        <button
                          onClick={() => handleSendEmail(consultation.id)}
                          disabled={isProcessing}
                          className="btn-primary flex items-center space-x-2 disabled:opacity-50"
                        >
                          <Send className="w-4 h-4" />
                          <span>发送邮件</span>
                        </button>
                      )}

                      <button
                        onClick={() => window.location.href = `/consultations/${consultation.id}`}
                        className="btn-secondary"
                      >
                        查看详情
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-800">新建咨询</h2>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className="label">咨询标题 *</label>
                <input
                  type="text"
                  className="input-field"
                  value={newConsultation.title}
                  onChange={(e) => setNewConsultation({ ...newConsultation, title: e.target.value })}
                  placeholder="如：春季形象提升咨询"
                  required
                />
              </div>
              <div>
                <label className="label">选择客户 *</label>
                <select
                  className="input-field"
                  value={newConsultation.client_id}
                  onChange={(e) => setNewConsultation({ ...newConsultation, client_id: e.target.value })}
                  required
                >
                  <option value="">请选择客户</option>
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="btn-secondary"
                >
                  取消
                </button>
                <button type="submit" className="btn-primary">
                  创建咨询
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
