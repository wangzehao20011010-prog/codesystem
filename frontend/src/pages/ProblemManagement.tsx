import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Plus, Edit, Trash2, Search, Filter, 
  BookOpen, Code, AlertCircle, Check, X 
} from 'lucide-react';
import { apiService } from '../services/api.ts';
import toast from 'react-hot-toast';

interface Problem {
  id: number;
  title: string;
  description: string;
  difficulty: string;
  problem_type: string;
  category?: string;
  tags?: string[];
  is_active: boolean;
  times_solved: number;
  success_rate: number;
  created_at: string;
}

interface ProblemFormData {
  title: string;
  description: string;
  difficulty: string;
  problem_type: string;
  thinking_focus: string;
  problem_statement: string;
  input_format?: string;
  output_format?: string;
  sample_input?: string;
  sample_output?: string;
  test_cases?: Array<{input: string, output: string}>;
  starter_code?: string;
  tags?: string[];
  category?: string;
  hints?: string[];
}

const ProblemManagement: React.FC = () => {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedProblem, setSelectedProblem] = useState<Problem | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  
  const [formData, setFormData] = useState<ProblemFormData>({
    title: '',
    description: '',
    difficulty: 'medium',
    problem_type: 'coding',
    thinking_focus: 'comprehensive',
    problem_statement: '',
    input_format: '',
    output_format: '',
    sample_input: '',
    sample_output: '',
    test_cases: [],
    starter_code: '# 在这里编写你的代码\n\n',
    tags: [],
    category: '',
    hints: []
  });

  const [newTag, setNewTag] = useState('');
  const [newHint, setNewHint] = useState('');
  const [newTestCase, setNewTestCase] = useState({ input: '', output: '' });

  useEffect(() => {
    fetchProblems();
  }, []);

  const fetchProblems = async () => {
    try {
      setLoading(true);
      const response = await apiService.problems.getAll({ page: 1, limit: 100 });
      setProblems(response.problems || []);
    } catch (error: any) {
      console.error('获取题目列表失败:', error);
      toast.error('获取题目列表失败');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!formData.title || !formData.problem_statement) {
      toast.error('请填写题目标题和描述');
      return;
    }

    try {
      await apiService.problems.create(formData);
      toast.success('题目创建成功！');
      setShowCreateModal(false);
      resetForm();
      fetchProblems();
    } catch (error: any) {
      console.error('创建失败:', error);
      toast.error('创建失败: ' + (error.response?.data?.detail || error.message));
    }
  };

  const handleEdit = async () => {
    if (!selectedProblem) return;

    try {
      await apiService.problems.update(selectedProblem.id.toString(), formData);
      toast.success('题目更新成功！');
      setShowEditModal(false);
      setSelectedProblem(null);
      resetForm();
      fetchProblems();
    } catch (error: any) {
      console.error('更新失败:', error);
      toast.error('更新失败: ' + (error.response?.data?.detail || error.message));
    }
  };

  const handleDelete = async (problemId: number) => {
    if (!window.confirm('确定要删除这道题目吗？此操作不可恢复。')) {
      return;
    }

    try {
      await apiService.problems.delete(problemId.toString());
      toast.success('题目删除成功！');
      fetchProblems();
    } catch (error: any) {
      console.error('删除失败:', error);
      toast.error('删除失败: ' + (error.response?.data?.detail || error.message));
    }
  };

  const openEditModal = (problem: Problem) => {
    setSelectedProblem(problem);
    // 这里需要获取完整的题目详情
    apiService.problems.getById(problem.id).then((data) => {
      setFormData({
        title: data.title || '',
        description: data.description || '',
        difficulty: data.difficulty || 'medium',
        problem_type: data.problem_type || 'coding',
        thinking_focus: data.thinking_focus || 'comprehensive',
        problem_statement: data.problem_statement || '',
        input_format: data.input_format || '',
        output_format: data.output_format || '',
        sample_input: data.sample_input || '',
        sample_output: data.sample_output || '',
        test_cases: data.test_cases || [],
        starter_code: data.starter_code || '',
        tags: data.tags || [],
        category: data.category || '',
        hints: data.hints || []
      });
      setShowEditModal(true);
    }).catch((error) => {
      toast.error('获取题目详情失败');
    });
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      difficulty: 'medium',
      problem_type: 'coding',
      thinking_focus: 'comprehensive',
      problem_statement: '',
      input_format: '',
      output_format: '',
      sample_input: '',
      sample_output: '',
      test_cases: [],
      starter_code: '# 在这里编写你的代码\n\n',
      tags: [],
      category: '',
      hints: []
    });
  };

  const addTag = () => {
    if (newTag && !formData.tags?.includes(newTag)) {
      setFormData({
        ...formData,
        tags: [...(formData.tags || []), newTag]
      });
      setNewTag('');
    }
  };

  const removeTag = (tag: string) => {
    setFormData({
      ...formData,
      tags: formData.tags?.filter(t => t !== tag)
    });
  };

  const addHint = () => {
    if (newHint) {
      setFormData({
        ...formData,
        hints: [...(formData.hints || []), newHint]
      });
      setNewHint('');
    }
  };

  const removeHint = (index: number) => {
    setFormData({
      ...formData,
      hints: formData.hints?.filter((_, i) => i !== index)
    });
  };

  const addTestCase = () => {
    if (newTestCase.input && newTestCase.output) {
      setFormData({
        ...formData,
        test_cases: [...(formData.test_cases || []), newTestCase]
      });
      setNewTestCase({ input: '', output: '' });
    }
  };

  const removeTestCase = (index: number) => {
    setFormData({
      ...formData,
      test_cases: formData.test_cases?.filter((_, i) => i !== index)
    });
  };

  const filteredProblems = problems.filter(problem => {
    const matchesSearch = problem.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         problem.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDifficulty = difficultyFilter === 'all' || problem.difficulty === difficultyFilter;
    return matchesSearch && matchesDifficulty;
  });

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'easy': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // 表单内容
  const renderProblemForm = () => (
    <div className="space-y-6">
      {/* 基本信息 */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            题目标题 *
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({...formData, title: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            placeholder="输入题目标题"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            难度 *
          </label>
          <select
            value={formData.difficulty}
            onChange={(e) => setFormData({...formData, difficulty: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="easy">简单</option>
            <option value="medium">中等</option>
            <option value="hard">困难</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          简短描述 *
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => setFormData({...formData, description: e.target.value})}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          rows={2}
          placeholder="题目的简短描述"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          完整题目描述 *
        </label>
        <textarea
          value={formData.problem_statement}
          onChange={(e) => setFormData({...formData, problem_statement: e.target.value})}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          rows={6}
          placeholder="输入完整的题目描述"
        />
      </div>

      {/* 输入输出格式 */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            输入格式
          </label>
          <textarea
            value={formData.input_format}
            onChange={(e) => setFormData({...formData, input_format: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            rows={3}
            placeholder="描述输入格式"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            输出格式
          </label>
          <textarea
            value={formData.output_format}
            onChange={(e) => setFormData({...formData, output_format: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            rows={3}
            placeholder="描述输出格式"
          />
        </div>
      </div>

      {/* 示例 */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            示例输入
          </label>
          <textarea
            value={formData.sample_input}
            onChange={(e) => setFormData({...formData, sample_input: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-mono"
            rows={3}
            placeholder="示例输入数据"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            示例输出
          </label>
          <textarea
            value={formData.sample_output}
            onChange={(e) => setFormData({...formData, sample_output: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-mono"
            rows={3}
            placeholder="示例输出结果"
          />
        </div>
      </div>

      {/* 测试用例 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          测试用例
        </label>
        <div className="space-y-2 mb-2">
          {formData.test_cases?.map((tc, index) => (
            <div key={index} className="flex items-start gap-2 p-3 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <div className="text-xs text-gray-600">输入: {tc.input}</div>
                <div className="text-xs text-gray-600">输出: {tc.output}</div>
              </div>
              <button
                onClick={() => removeTestCase(index)}
                className="text-red-500 hover:text-red-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            value={newTestCase.input}
            onChange={(e) => setNewTestCase({...newTestCase, input: e.target.value})}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
            placeholder="测试输入"
          />
          <input
            type="text"
            value={newTestCase.output}
            onChange={(e) => setNewTestCase({...newTestCase, output: e.target.value})}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
            placeholder="期望输出"
          />
        </div>
        <button
          onClick={addTestCase}
          className="mt-2 px-3 py-1 bg-gray-200 text-gray-700 rounded text-sm hover:bg-gray-300"
        >
          添加测试用例
        </button>
      </div>

      {/* 初始代码 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          初始代码模板
        </label>
        <textarea
          value={formData.starter_code}
          onChange={(e) => setFormData({...formData, starter_code: e.target.value})}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-mono"
          rows={6}
          placeholder="提供给学生的初始代码"
        />
      </div>

      {/* 标签 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          标签
        </label>
        <div className="flex flex-wrap gap-2 mb-2">
          {formData.tags?.map((tag, index) => (
            <span
              key={index}
              className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-sm flex items-center gap-1"
            >
              {tag}
              <button onClick={() => removeTag(tag)} className="hover:text-blue-900">
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addTag()}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
            placeholder="添加标签（按回车）"
          />
          <button
            onClick={addTag}
            className="px-3 py-2 bg-gray-200 text-gray-700 rounded text-sm hover:bg-gray-300"
          >
            添加
          </button>
        </div>
      </div>

      {/* 提示 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          提示
        </label>
        <div className="space-y-2 mb-2">
          {formData.hints?.map((hint, index) => (
            <div key={index} className="flex items-start gap-2 p-2 bg-gray-50 rounded">
              <span className="flex-1 text-sm">{hint}</span>
              <button
                onClick={() => removeHint(index)}
                className="text-red-500 hover:text-red-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={newHint}
            onChange={(e) => setNewHint(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addHint()}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
            placeholder="添加提示（按回车）"
          />
          <button
            onClick={addHint}
            className="px-3 py-2 bg-gray-200 text-gray-700 rounded text-sm hover:bg-gray-300"
          >
            添加
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {/* 头部 */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">题目库管理</h1>
            <p className="text-gray-600 mt-2">创建和管理编程题目</p>
          </div>
          <button
            onClick={() => {
              resetForm();
              setShowCreateModal(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            <Plus className="w-5 h-5" />
            创建新题目
          </button>
        </div>

        {/* 搜索和筛选 */}
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="搜索题目..."
              />
            </div>
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">全部难度</option>
              <option value="easy">简单</option>
              <option value="medium">中等</option>
              <option value="hard">困难</option>
            </select>
          </div>
        </div>

        {/* 题目列表 */}
        {loading ? (
          <div className="text-center py-8 text-gray-600">加载中...</div>
        ) : filteredProblems.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">暂无题目</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredProblems.map((problem) => (
              <motion.div
                key={problem.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-semibold text-gray-800">
                        {problem.title}
                      </h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(problem.difficulty)}`}>
                        {problem.difficulty}
                      </span>
                      {!problem.is_active && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                          未激活
                        </span>
                      )}
                    </div>
                    <p className="text-gray-600 mb-3">{problem.description}</p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>{problem.times_solved} 人完成</span>
                      <span>通过率: {problem.success_rate.toFixed(1)}%</span>
                      {problem.category && <span>分类: {problem.category}</span>}
                    </div>
                    {problem.tags && problem.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {problem.tags.map((tag, idx) => (
                          <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => openEditModal(problem)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                      title="编辑"
                    >
                      <Edit className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleDelete(problem.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                      title="删除"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {/* 创建题目模态框 */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="p-6 border-b sticky top-0 bg-white z-10">
              <h2 className="text-2xl font-bold text-gray-800">创建新题目</h2>
            </div>
            <div className="p-6">
              {renderProblemForm()}
            </div>
            <div className="p-6 border-t sticky bottom-0 bg-white flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  resetForm();
                }}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={handleCreate}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              >
                创建题目
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* 编辑题目模态框 */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="p-6 border-b sticky top-0 bg-white z-10">
              <h2 className="text-2xl font-bold text-gray-800">编辑题目</h2>
            </div>
            <div className="p-6">
              {renderProblemForm()}
            </div>
            <div className="p-6 border-t sticky bottom-0 bg-white flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setSelectedProblem(null);
                  resetForm();
                }}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={handleEdit}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              >
                保存更改
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default ProblemManagement;



