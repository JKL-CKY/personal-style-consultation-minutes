import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { consultationsAPI } from '../services/api';
import { ArrowLeft, Upload, Mic, Brain, Send, Clock, CheckCircle, AlertCircle, User, FileText } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function ConsultationDetail() {
  const { id } = useParams();
  const [consultation, setConsultation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    loadConsultation();
  }, [id]);

  const loadConsultation = async () => {
    try {
      const response = await consultationsAPI.getById(id);
      setConsultation(response.data);
    } catch (error) {
      console.error('Failed to load consultation:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (file) => {
    try {
      setProcessing(true);
      await consultationsAPI.uploadAudio(id, file);
      loadConsultation();
    } catch (error) {
      console.error('Failed to upload audio:', error);
    } finally {
      setProcessing(false);
    }
  };

  const handleTranscribe = async () => {
    try {
      setProcessing(true);
      await consultationsAPI.transcribe(id);
      loadConsultation();
    } catch (error) {
      console.error('Failed to transcribe:', error);
    } finally {
      setProcessing(false);
    }
  };

  const handleAnalyze = async () => {
    try {
      setProcessing(true);
      await consultationsAPI.analyze(id);
      loadConsultation();
    } catch (error) {
      console.error('Failed to analyze:', error);
    } finally {
      setProcessing(false);
    }
  };

  const handleSendEmail = async () => {
    try {
      setProcessing(true);
      await consultationsAPI.sendEmail(id);
      loadConsultation();
    } catch (error) {
      console.error('Failed to send email:', error);
    } finally {
      setProcessing(false);
    }
  };

  const handleProcessFull = async () => {
    try {
      setProcessing(true);
      await consultationsAPI.processFull(id);
      setTimeout(loadConsultation, 3000);
    } catch (error) {
      console.error('Failed to process:', error);
    } finally {
      setProcessing(false);
    }
  };

  const getStatusConfig = (status) => {
    const configs = {
      pending: { color: 'bg-gray-100 text-gray-600', icon: Clock, label: '待处理' },
      audio_uploaded: { color: 'bg-blue-100 text-blue-600', icon: Upload, label: '音频已上传' },
      transcribed: { color: 'bg-purple-100 text-purple-600', icon: FileText, label: '已转写' },
      analyzed: { color: 'bg-green-100 text-green-600', icon: CheckCircle, label: '分析完成' },
      email_sent: { color: 'bg-blue-100 text-blue-600', icon: Send, label: '邮件已发送' },
      completed: { color: 'bg-green-100 text-green-600', icon: CheckCircle, label: '已完成' },
      failed: { color: 'bg-red-100 text-red-600', icon: AlertCircle, label: '失败' },
    };
    return configs[status] || configs.pending;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (!consultation) {
    return <div className="text-center py-12 text-gray-500">咨询记录不存在</div>;
  }

  const statusConfig = getStatusConfig(consultation.status);
  const StatusIcon = statusConfig.icon;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link to="/consultations" className="p-2 hover:bg-gray-100 rounded-lg transition-all">
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">{consultation.title}</h1>
            <div className="flex items-center space-x-3 mt-1">
              <span className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-sm font-medium ${statusConfig.color}`}>
                <StatusIcon className="w-4 h-4" />
                <span>{statusConfig.label}</span>
              </span>
              {consultation.color_season && (
                <span className="px-3 py-1 bg-purple-100 text-purple-600 rounded-full text-sm font-medium">
                  {consultation.color_season}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex space-x-2">
          {consultation.status === 'pending' && (
            <label className="btn-secondary flex items-center space-x-2 cursor-pointer">
              <Upload className="w-4 h-4" />
              <span>上传音频</span>
              <input
                type="file"
                accept="audio/*"
                className="hidden"
                disabled={processing}
                onChange={(e) => {
                  if (e.target.files[0]) {
                    handleFileUpload(e.target.files[0]);
                  }
                }}
              />
            </label>
          )}

          {consultation.status === 'audio_uploaded' && (
            <>
              <button
                onClick={handleTranscribe}
                disabled={processing}
                className="btn-secondary flex items-center space-x-2 disabled:opacity-50"
              >
                <Mic className="w-4 h-4" />
                <span>转写音频</span>
              </button>
              <button
                onClick={handleProcessFull}
                disabled={processing}
                className="btn-primary flex items-center space-x-2 disabled:opacity-50"
              >
                {processing ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                ) : (
                  <Brain className="w-4 h-4" />
                )}
                <span>{processing ? '处理中...' : '一键处理'}</span>
              </button>
            </>
          )}

          {consultation.status === 'transcribed' && (
            <button
              onClick={handleAnalyze}
              disabled={processing}
              className="btn-primary flex items-center space-x-2 disabled:opacity-50"
            >
              <Brain className="w-4 h-4" />
              <span>AI风格分析</span>
            </button>
          )}

          {(consultation.status === 'analyzed') && (
            <button
              onClick={handleSendEmail}
              disabled={processing}
              className="btn-primary flex items-center space-x-2 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>发送报告邮件</span>
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {[
              { id: 'overview', label: '概览' },
              { id: 'transcript', label: '对话转写' },
              { id: 'analysis', label: '风格分析' },
              { id: 'report', label: '完整报告' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 border-b-2 font-medium transition-all ${
                  activeTab === tab.id
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-gray-800 mb-4">咨询信息</h3>
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-500">咨询ID</span>
                    <span className="font-medium">#{consultation.id}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-500">创建时间</span>
                    <span className="font-medium">
                      {new Date(consultation.created_at).toLocaleString('zh-CN')}
                    </span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-500">客户ID</span>
                    <span className="font-medium">#{consultation.client_id}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-500">顾问ID</span>
                    <span className="font-medium">#{consultation.consultant_id}</span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-800 mb-4">处理进度</h3>
                <div className="space-y-4">
                  {[
                    { key: 'audio', label: '音频上传', completed: consultation.audio_file_path, icon: Upload },
                    { key: 'transcript', label: '语音转写', completed: consultation.transcript, icon: Mic },
                    { key: 'analysis', label: '风格分析', completed: consultation.style_analysis, icon: Brain },
                    { key: 'email', label: '邮件发送', completed: consultation.status === 'email_sent' || consultation.status === 'completed', icon: Send },
                  ].map((step) => {
                    const StepIcon = step.icon;
                    return (
                      <div key={step.key} className="flex items-center space-x-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          step.completed ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'
                        }`}>
                          {step.completed ? (
                            <CheckCircle className="w-5 h-5" />
                          ) : (
                            <StepIcon className="w-5 h-5" />
                          )}
                        </div>
                        <div className="flex-1">
                          <p className={`font-medium ${step.completed ? 'text-gray-800' : 'text-gray-400'}`}>
                            {step.label}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'transcript' && (
            <div className="space-y-6">
              {consultation.transcript ? (
                <>
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-3 flex items-center space-x-2">
                      <User className="w-5 h-5 text-purple-600" />
                      <span>完整对话</span>
                    </h3>
                    <div className="bg-gray-50 rounded-xl p-4 whitespace-pre-wrap text-gray-700">
                      {consultation.transcript}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="font-semibold text-gray-800 mb-3">顾问发言</h3>
                      <div className="bg-blue-50 rounded-xl p-4 whitespace-pre-wrap text-gray-700">
                        {consultation.consultant_transcript || '暂无内容'}
                      </div>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800 mb-3">客户发言</h3>
                      <div className="bg-green-50 rounded-xl p-4 whitespace-pre-wrap text-gray-700">
                        {consultation.client_transcript || '暂无内容'}
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-12">
                  <Mic className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">暂无转写内容</p>
                  <p className="text-sm text-gray-400 mt-1">上传音频并完成转写后将显示对话内容</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'analysis' && (
            <div className="space-y-6">
              {consultation.style_analysis ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-4">
                      <p className="text-sm text-purple-600 font-medium">色彩季型</p>
                      <p className="text-2xl font-bold text-purple-700 mt-1">
                        {consultation.color_season || '待确定'}
                      </p>
                    </div>
                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4">
                      <p className="text-sm text-blue-600 font-medium">风格 Archetype</p>
                      <p className="text-lg font-bold text-blue-700 mt-1">
                        {consultation.style_analysis.style_archetype || '待确定'}
                      </p>
                    </div>
                    <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4">
                      <p className="text-sm text-green-600 font-medium">购物清单</p>
                      <p className="text-2xl font-bold text-green-700 mt-1">
                        {consultation.shopping_list?.length || 0} 项
                      </p>
                    </div>
                  </div>

                  {consultation.style_recommendations && (
                    <div>
                      <h3 className="font-semibold text-gray-800 mb-3">风格建议</h3>
                      <div className="bg-gray-50 rounded-xl p-4 whitespace-pre-wrap text-gray-700">
                        {consultation.style_recommendations}
                      </div>
                    </div>
                  )}

                  {consultation.shopping_list && consultation.shopping_list.length > 0 && (
                    <div>
                      <h3 className="font-semibold text-gray-800 mb-3">购物清单</h3>
                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse">
                          <thead>
                            <tr className="bg-gray-100">
                              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">优先级</th>
                              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">品类</th>
                              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">单品</th>
                              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">颜色</th>
                              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">款式</th>
                              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">理由</th>
                            </tr>
                          </thead>
                          <tbody>
                            {consultation.shopping_list.map((item, index) => (
                              <tr key={index} className="border-b border-gray-200 hover:bg-gray-50">
                                <td className="px-4 py-3">
                                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                    item.priority === '高' ? 'bg-red-100 text-red-600' :
                                    item.priority === '中' ? 'bg-yellow-100 text-yellow-600' :
                                    'bg-green-100 text-green-600'
                                  }`}>
                                    {item.priority}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-gray-700">{item.category}</td>
                                <td className="px-4 py-3 font-medium text-gray-800">{item.item}</td>
                                <td className="px-4 py-3 text-gray-700">{item.color}</td>
                                <td className="px-4 py-3 text-gray-700">{item.style}</td>
                                <td className="px-4 py-3 text-gray-600 text-sm">{item.reason}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-12">
                  <Brain className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">暂无风格分析结果</p>
                  <p className="text-sm text-gray-400 mt-1">完成转写后进行AI风格分析</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'report' && (
            <div>
              {consultation.summary_markdown ? (
                <div className="markdown-content max-w-4xl mx-auto">
                  <ReactMarkdown>{consultation.summary_markdown}</ReactMarkdown>
                </div>
              ) : (
                <div className="text-center py-12">
                  <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">暂无完整报告</p>
                  <p className="text-sm text-gray-400 mt-1">完成风格分析后将生成完整报告</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
