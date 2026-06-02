import { useState, useEffect } from 'react';
import { clientsAPI } from '../services/api';
import { Plus, Search, Edit, User, Phone, Mail, Briefcase } from 'lucide-react';

export default function Clients() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    age: '',
    gender: '',
    body_type: '',
    skin_tone: '',
    hair_color: '',
    eye_color: '',
    occupation: '',
  });

  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    try {
      const response = await clientsAPI.getAll();
      setClients(response.data);
    } catch (error) {
      console.error('Failed to load clients:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingClient) {
        await clientsAPI.update(editingClient.id, formData);
      } else {
        await clientsAPI.create(formData);
      }
      loadClients();
      closeModal();
    } catch (error) {
      console.error('Failed to save client:', error);
    }
  };

  const handleEdit = (client) => {
    setEditingClient(client);
    setFormData({
      name: client.name,
      email: client.email,
      phone: client.phone || '',
      age: client.age || '',
      gender: client.gender || '',
      body_type: client.body_type || '',
      skin_tone: client.skin_tone || '',
      hair_color: client.hair_color || '',
      eye_color: client.eye_color || '',
      occupation: client.occupation || '',
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingClient(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      age: '',
      gender: '',
      body_type: '',
      skin_tone: '',
      hair_color: '',
      eye_color: '',
      occupation: '',
    });
  };

  const filteredClients = clients.filter(
    (client) =>
      client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.email.toLowerCase().includes(searchTerm.toLowerCase())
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
        <h1 className="text-2xl font-bold text-gray-800">客户管理</h1>
        <button
          onClick={() => setShowModal(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>添加客户</span>
        </button>
      </div>

      <div className="card">
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="搜索客户姓名或邮箱..."
            className="input-field pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {filteredClients.length === 0 ? (
          <div className="text-center py-12">
            <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">暂无客户记录</p>
            <button
              onClick={() => setShowModal(true)}
              className="mt-4 text-purple-600 hover:text-purple-700 font-medium"
            >
              添加第一个客户
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredClients.map((client) => (
              <div
                key={client.id}
                className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-all cursor-pointer"
                onClick={() => window.location.href = `/clients/${client.id}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                    {client.name.charAt(0)}
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEdit(client);
                    }}
                    className="p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-all"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                </div>
                <h3 className="font-semibold text-gray-800 mb-2">{client.name}</h3>
                <div className="space-y-1 text-sm text-gray-500">
                  <div className="flex items-center space-x-2">
                    <Mail className="w-4 h-4" />
                    <span>{client.email}</span>
                  </div>
                  {client.phone && (
                    <div className="flex items-center space-x-2">
                      <Phone className="w-4 h-4" />
                      <span>{client.phone}</span>
                    </div>
                  )}
                  {client.occupation && (
                    <div className="flex items-center space-x-2">
                      <Briefcase className="w-4 h-4" />
                      <span>{client.occupation}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-800">
                {editingClient ? '编辑客户' : '添加客户'}
              </h2>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="label">姓名 *</label>
                  <input
                    type="text"
                    className="input-field"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="label">邮箱 *</label>
                  <input
                    type="email"
                    className="input-field"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="label">电话</label>
                  <input
                    type="tel"
                    className="input-field"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label">年龄</label>
                  <input
                    type="number"
                    className="input-field"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label">性别</label>
                  <select
                    className="input-field"
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  >
                    <option value="">请选择</option>
                    <option value="女">女</option>
                    <option value="男">男</option>
                    <option value="其他">其他</option>
                  </select>
                </div>
                <div>
                  <label className="label">体型</label>
                  <select
                    className="input-field"
                    value={formData.body_type}
                    onChange={(e) => setFormData({ ...formData, body_type: e.target.value })}
                  >
                    <option value="">请选择</option>
                    <option value="沙漏型">沙漏型</option>
                    <option value="梨型">梨型</option>
                    <option value="苹果型">苹果型</option>
                    <option value="长方形">长方形</option>
                    <option value="倒三角型">倒三角型</option>
                    <option value="娇小">娇小</option>
                    <option value="丰满">丰满</option>
                  </select>
                </div>
                <div>
                  <label className="label">肤色</label>
                  <select
                    className="input-field"
                    value={formData.skin_tone}
                    onChange={(e) => setFormData({ ...formData, skin_tone: e.target.value })}
                  >
                    <option value="">请选择</option>
                    <option value="冷白">冷白</option>
                    <option value="暖白">暖白</option>
                    <option value="自然">自然</option>
                    <option value="小麦">小麦</option>
                    <option value="健康">健康</option>
                  </select>
                </div>
                <div>
                  <label className="label">发色</label>
                  <select
                    className="input-field"
                    value={formData.hair_color}
                    onChange={(e) => setFormData({ ...formData, hair_color: e.target.value })}
                  >
                    <option value="">请选择</option>
                    <option value="黑色">黑色</option>
                    <option value="深棕">深棕</option>
                    <option value="浅棕">浅棕</option>
                    <option value="金色">金色</option>
                    <option value="红色">红色</option>
                    <option value="灰色">灰色</option>
                  </select>
                </div>
                <div>
                  <label className="label">眼色</label>
                  <select
                    className="input-field"
                    value={formData.eye_color}
                    onChange={(e) => setFormData({ ...formData, eye_color: e.target.value })}
                  >
                    <option value="">请选择</option>
                    <option value="深棕">深棕</option>
                    <option value="浅棕">浅棕</option>
                    <option value="黑色">黑色</option>
                    <option value="蓝色">蓝色</option>
                    <option value="绿色">绿色</option>
                    <option value="灰色">灰色</option>
                  </select>
                </div>
                <div>
                  <label className="label">职业</label>
                  <input
                    type="text"
                    className="input-field"
                    value={formData.occupation}
                    onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={closeModal} className="btn-secondary">
                  取消
                </button>
                <button type="submit" className="btn-primary">
                  {editingClient ? '保存修改' : '添加客户'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
