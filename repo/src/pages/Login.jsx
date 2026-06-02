import { useState } from 'react';
import { authAPI } from '../services/api';
import { Palette, LogIn, UserPlus } from 'lucide-react';

export default function Login({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    specialty: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isRegister) {
        await authAPI.register(formData);
      }

      const response = await authAPI.login(formData.email, formData.password);
      const { access_token } = response.data;

      const meResponse = await authAPI.getMe();
      onLogin(access_token, meResponse.data);
    } catch (err) {
      setError(err.response?.data?.detail || '登录失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl shadow-lg mb-4">
            <Palette className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800">个人形象设计咨询系统</h1>
          <p className="text-gray-600 mt-2">专业的形象顾问管理平台</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="flex mb-6 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setIsRegister(false)}
              className={`flex-1 flex items-center justify-center space-x-2 py-2 rounded-md transition-all ${
                !isRegister ? 'bg-white shadow text-purple-600' : 'text-gray-500'
              }`}
            >
              <LogIn className="w-4 h-4" />
              <span>登录</span>
            </button>
            <button
              onClick={() => setIsRegister(true)}
              className={`flex-1 flex items-center justify-center space-x-2 py-2 rounded-md transition-all ${
                isRegister ? 'bg-white shadow text-purple-600' : 'text-gray-500'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              <span>注册</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <>
                <div>
                  <label className="label">姓名</label>
                  <input
                    type="text"
                    className="input-field"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required={isRegister}
                    placeholder="请输入姓名"
                  />
                </div>
                <div>
                  <label className="label">专业领域</label>
                  <input
                    type="text"
                    className="input-field"
                    value={formData.specialty}
                    onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                    placeholder="如：色彩顾问、造型师等"
                  />
                </div>
              </>
            )}

            <div>
              <label className="label">邮箱</label>
              <input
                type="email"
                className="input-field"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                placeholder="请输入邮箱"
              />
            </div>

            <div>
              <label className="label">密码</label>
              <input
                type="password"
                className="input-field"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                placeholder="请输入密码"
                minLength={6}
              />
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? '处理中...' : isRegister ? '注册并登录' : '登录'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
