import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Code, Clock, TrendingUp, Search, Filter } from 'lucide-react';
import { apiService } from '../services/api.ts';
import toast from 'react-hot-toast';

interface Problem {
  id: number;
  title: string;
  description: string;
  difficulty: string;
  thinking_focus?: string;
  thinkingFocus?: string;
  times_solved?: number;
  timesSolved?: number;
  average_score?: number;
  averageScore?: number;
}

const ProblemList: React.FC = () => {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('all');

  useEffect(() => {
    fetchProblems();
  }, []);

  const fetchProblems = async () => {
    try {
      setLoading(true);
      const response = await apiService.problems.getAll();
      // 后端返回的数据结构是 { total, page, limit, problems }
      setProblems(response.problems || []);
    } catch (error: any) {
      toast.error('获取题目列表失败：' + (error.message || '未知错误'));
      console.error('Error fetching problems:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'easy':
        return 'bg-green-500/20 text-green-400 border-green-500/50';
      case 'medium':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50';
      case 'hard':
        return 'bg-red-500/20 text-red-400 border-red-500/50';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/50';
    }
  };

  const getDifficultyText = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'easy':
        return '简单';
      case 'medium':
        return '中等';
      case 'hard':
        return '困难';
      default:
        return difficulty;
    }
  };

  const getThinkingFocusText = (focus: string) => {
    const focusMap: { [key: string]: string } = {
      'problem_abstraction': '问题抽象',
      'algorithm_selection': '算法选择',
      'model_interpretation': '模型解释',
      'ethical_reasoning': '伦理推理',
      '综合能力': '综合能力'
    };
    return focusMap[focus] || focus;
  };

  const filteredProblems = problems.filter(problem => {
    const matchesSearch = problem.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         problem.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDifficulty = difficultyFilter === 'all' || 
                              problem.difficulty.toLowerCase() === difficultyFilter.toLowerCase();
    return matchesSearch && matchesDifficulty;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500 mx-auto mb-4"></div>
          <p className="text-slate-400">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">编程练习</h1>
          <p className="text-slate-400">选择题目开始你的思维训练之旅</p>
        </div>
      </div>

      {/* 搜索和筛选 */}
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700">
        <div className="flex flex-col md:flex-row gap-4">
          {/* 搜索框 */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="搜索题目..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          {/* 难度筛选 */}
          <div className="flex items-center gap-2">
            <Filter className="text-slate-400 w-5 h-5" />
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="all">全部难度</option>
              <option value="easy">简单</option>
              <option value="medium">中等</option>
              <option value="hard">困难</option>
            </select>
          </div>
        </div>

        {/* 统计信息 */}
        <div className="mt-4 flex items-center gap-4 text-sm text-slate-400">
          <span>共 {problems.length} 道题目</span>
          {searchTerm && <span>找到 {filteredProblems.length} 个匹配结果</span>}
        </div>
      </div>

      {/* 题目列表 */}
      {filteredProblems.length === 0 ? (
        <div className="text-center py-12 bg-slate-800/30 rounded-xl border border-slate-700">
          <Code className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 text-lg mb-2">暂无题目</p>
          <p className="text-slate-500 text-sm">请稍后再试或调整筛选条件</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredProblems.map((problem, index) => (
            <motion.div
              key={problem.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Link
                to={`/problem/${problem.id}`}
                className="block bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700 hover:border-teal-500/50 hover:bg-slate-800/80 transition-all duration-200 group"
              >
                <div className="flex flex-col md:flex-row md:items-center gap-4">
                  {/* 题目信息 */}
                  <div className="flex-1">
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-10 h-10 bg-gradient-to-r from-teal-400 to-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Code className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-white group-hover:text-teal-400 transition-colors mb-2">
                          {problem.title}
                        </h3>
                        <p className="text-slate-400 text-sm line-clamp-2">
                          {problem.description}
                        </p>
                      </div>
                    </div>

                    {/* 标签和统计 */}
                    <div className="flex flex-wrap items-center gap-3">
                      {/* 难度标签 */}
                      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getDifficultyColor(problem.difficulty)}`}>
                        {getDifficultyText(problem.difficulty)}
                      </span>

                      {/* 思维能力标签 */}
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-purple-500/20 text-purple-400 border border-purple-500/50">
                        {getThinkingFocusText(problem.thinking_focus || problem.thinkingFocus || '')}
                      </span>

                      {/* 统计信息 */}
                      <div className="flex items-center gap-4 text-sm text-slate-400 ml-auto">
                        <div className="flex items-center gap-1">
                          <TrendingUp className="w-4 h-4" />
                          <span>{problem.times_solved || problem.timesSolved || 0} 人完成</span>
                        </div>
                        {(problem.average_score || problem.averageScore || 0) > 0 && (
                          <div className="flex items-center gap-1">
                            <span>平均分: {(problem.average_score || problem.averageScore || 0).toFixed(1)}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* 开始按钮 */}
                  <div className="flex-shrink-0">
                    <div className="px-6 py-3 bg-teal-500 text-white rounded-lg font-medium group-hover:bg-teal-400 transition-colors">
                      开始挑战
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProblemList;

