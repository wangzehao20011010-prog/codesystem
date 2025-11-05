import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQueryClient } from 'react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Code, Send, ArrowLeft, BookOpen, Target, Play, CheckCircle, XCircle, Zap } from 'lucide-react';
import { apiService } from '../services/api.ts';
import toast from 'react-hot-toast';

interface Problem {
  id: number;
  title: string;
  description: string;
  difficulty: string;
  problem_statement: string;
  input_format?: string;
  output_format?: string;
  sample_input?: string;
  sample_output?: string;
  starter_code?: string;
  tags?: string[];
  test_cases?: Array<{input: string, output: string}>;
}

interface ExecutionResult {
  success: boolean;
  stdout: string;
  stderr: string;
  execution_time: number;
  memory_used: number;
  error_message?: string;
}

interface TestResult {
  test_case_id: number;
  input: string;
  expected_output: string;
  actual_output: string;
  passed: boolean;
  execution_time: number;
  error_message?: string;
}

const ProblemSolver: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [problem, setProblem] = useState<Problem | null>(null);
  const [code, setCode] = useState('');
  const [inputData, setInputData] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [running, setRunning] = useState(false);
  const [testing, setTesting] = useState(false);
  const [executionResult, setExecutionResult] = useState<ExecutionResult | null>(null);
  const [testResults, setTestResults] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'input' | 'output' | 'test'>('input');

  useEffect(() => {
    if (id) {
      fetchProblem(parseInt(id));
    }
  }, [id]);

  const fetchProblem = async (problemId: number) => {
    try {
      setLoading(true);
      const response = await apiService.problems.getById(problemId);
      setProblem(response);
      setCode(response.starter_code || '# 在这里编写你的代码\n\n');
      if (response.sample_input) {
        setInputData(response.sample_input);
      }
    } catch (error: any) {
      console.error('获取题目失败:', error);
      toast.error('获取题目失败: ' + (error.response?.data?.detail || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleRunCode = async () => {
    if (!code.trim()) {
      toast.error('请先编写代码');
      return;
    }

    try {
      setRunning(true);
      setActiveTab('output');
      const result = await apiService.execution.runCode(code, inputData);
      setExecutionResult(result);
      if (result.success) {
        toast.success('代码运行成功！');
      } else {
        toast.error('代码运行出错');
      }
    } catch (error: any) {
      console.error('运行失败:', error);
      toast.error('运行失败: ' + (error.response?.data?.detail || error.message));
    } finally {
      setRunning(false);
    }
  };

  const handleTestCode = async () => {
    if (!problem || !code.trim()) {
      toast.error('请先编写代码');
      return;
    }

    try {
      setTesting(true);
      setActiveTab('test');
      const result = await apiService.execution.testCode(problem.id, code);
      setTestResults(result);
      
      const passRate = result.summary.pass_rate;
      if (passRate === 100) {
        toast.success(`🎉 全部通过！(${result.summary.passed_tests}/${result.summary.total_tests})`);
      } else if (passRate >= 50) {
        toast(`部分通过 (${result.summary.passed_tests}/${result.summary.total_tests})`, {icon: '⚠️'});
      } else {
        toast.error(`测试未通过 (${result.summary.passed_tests}/${result.summary.total_tests})`);
      }
    } catch (error: any) {
      console.error('测试失败:', error);
      toast.error('测试失败: ' + (error.response?.data?.detail || error.message));
    } finally {
      setTesting(false);
    }
  };

  const handleSubmit = async () => {
    if (!problem || !code.trim()) {
      toast.error('请先编写代码');
      return;
    }

    try {
      setSubmitting(true);
      const response = await apiService.assessment.submitCode({
        problem_id: problem.id,
        code: code,
        language: 'python'
      });
      
      toast.success('提交成功！评估完成');
      
      // 刷新dashboard数据缓存
      queryClient.invalidateQueries('dashboardData');
      
      // 导航到dashboard
      navigate(`/dashboard`);
    } catch (error: any) {
      console.error('提交失败:', error);
      toast.error('提交失败: ' + (error.response?.data?.detail || error.message));
    } finally {
      setSubmitting(false);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'easy':
        return 'bg-green-100 text-green-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'hard':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-gray-600">加载中...</div>
      </div>
    );
  }

  if (!problem) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-xl text-gray-600 mb-4">题目未找到</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            返回首页
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航栏 */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="w-5 h-5" />
              返回
            </button>
            <div className="flex items-center gap-4">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getDifficultyColor(problem.difficulty)}`}>
                {problem.difficulty}
              </span>
              <button
                onClick={handleRunCode}
                disabled={running}
                className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                <Play className="w-4 h-4" />
                {running ? '运行中...' : '运行代码'}
              </button>
              <button
                onClick={handleTestCode}
                disabled={testing}
                className="flex items-center gap-2 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                <Zap className="w-4 h-4" />
                {testing ? '测试中...' : '测试'}
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                <Send className="w-4 h-4" />
                {submitting ? '提交中...' : '提交评估'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 左侧：题目描述 */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-lg shadow-lg p-6 overflow-y-auto"
            style={{ maxHeight: 'calc(100vh - 200px)' }}
          >
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-gray-800 mb-2">{problem.title}</h1>
              <p className="text-gray-600">{problem.description}</p>
            </div>

            {problem.tags && problem.tags.length > 0 && (
              <div className="mb-6">
                <div className="flex flex-wrap gap-2">
                  {problem.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-6">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <BookOpen className="w-5 h-5 text-blue-500" />
                  <h2 className="text-lg font-semibold text-gray-800">题目描述</h2>
                </div>
                <div className="prose prose-sm max-w-none">
                  <pre className="bg-gray-50 p-4 rounded-lg whitespace-pre-wrap text-sm">
                    {problem.problem_statement}
                  </pre>
                </div>
              </div>

              {problem.input_format && (
                <div>
                  <h3 className="font-semibold text-gray-800 mb-2">输入格式</h3>
                  <pre className="bg-gray-50 p-4 rounded-lg whitespace-pre-wrap text-sm">
                    {problem.input_format}
                  </pre>
                </div>
              )}

              {problem.output_format && (
                <div>
                  <h3 className="font-semibold text-gray-800 mb-2">输出格式</h3>
                  <pre className="bg-gray-50 p-4 rounded-lg whitespace-pre-wrap text-sm">
                    {problem.output_format}
                  </pre>
                </div>
              )}

              {problem.sample_input && (
                <div>
                  <h3 className="font-semibold text-gray-800 mb-2">示例输入</h3>
                  <pre className="bg-gray-50 p-4 rounded-lg whitespace-pre-wrap text-sm font-mono">
                    {problem.sample_input}
                  </pre>
                </div>
              )}

              {problem.sample_output && (
                <div>
                  <h3 className="font-semibold text-gray-800 mb-2">示例输出</h3>
                  <pre className="bg-gray-50 p-4 rounded-lg whitespace-pre-wrap text-sm font-mono">
                    {problem.sample_output}
                  </pre>
                </div>
              )}
            </div>
          </motion.div>

          {/* 右侧：代码编辑器和结果 */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col gap-4"
          >
            {/* 代码编辑器 */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center gap-2 mb-4">
                <Code className="w-5 h-5 text-blue-500" />
                <h2 className="text-lg font-semibold text-gray-800">代码编辑器</h2>
                <span className="text-sm text-gray-500 ml-auto">Python 3</span>
              </div>
              
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full font-mono text-sm p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                style={{ 
                  minHeight: '400px',
                  resize: 'vertical',
                  fontFamily: 'Monaco, Consolas, "Courier New", monospace'
                }}
                placeholder="在这里编写你的 Python 代码..."
              />
            </div>

            {/* 输入/输出/测试结果区域 */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              {/* 标签页 */}
              <div className="flex border-b mb-4">
                <button
                  onClick={() => setActiveTab('input')}
                  className={`px-4 py-2 font-medium ${
                    activeTab === 'input'
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  输入
                </button>
                <button
                  onClick={() => setActiveTab('output')}
                  className={`px-4 py-2 font-medium ${
                    activeTab === 'output'
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  输出
                </button>
                <button
                  onClick={() => setActiveTab('test')}
                  className={`px-4 py-2 font-medium ${
                    activeTab === 'test'
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  测试结果
                </button>
              </div>

              {/* 内容区域 */}
              <div className="min-h-[200px]">
                {activeTab === 'input' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      自定义输入（可选）
                    </label>
                    <textarea
                      value={inputData}
                      onChange={(e) => setInputData(e.target.value)}
                      className="w-full font-mono text-sm p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      rows={8}
                      placeholder="输入测试数据..."
                    />
                  </div>
                )}

                {activeTab === 'output' && (
                  <div>
                    {executionResult ? (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {executionResult.success ? (
                              <CheckCircle className="w-5 h-5 text-green-500" />
                            ) : (
                              <XCircle className="w-5 h-5 text-red-500" />
                            )}
                            <span className={`font-medium ${
                              executionResult.success ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {executionResult.success ? '运行成功' : '运行失败'}
                            </span>
                          </div>
                          <div className="text-sm text-gray-500">
                            耗时: {executionResult.execution_time.toFixed(2)}ms
                          </div>
                        </div>

                        {executionResult.stdout && (
                          <div>
                            <h4 className="text-sm font-medium text-gray-700 mb-2">标准输出：</h4>
                            <pre className="bg-gray-50 p-4 rounded-lg whitespace-pre-wrap text-sm font-mono">
                              {executionResult.stdout}
                            </pre>
                          </div>
                        )}

                        {executionResult.stderr && (
                          <div>
                            <h4 className="text-sm font-medium text-red-700 mb-2">错误信息：</h4>
                            <pre className="bg-red-50 p-4 rounded-lg whitespace-pre-wrap text-sm font-mono text-red-600">
                              {executionResult.stderr}
                            </pre>
                          </div>
                        )}

                        {executionResult.error_message && (
                          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                            <p className="text-sm text-red-600">{executionResult.error_message}</p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-center text-gray-500 py-8">
                        点击"运行代码"按钮查看执行结果
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'test' && (
                  <div>
                    {testResults ? (
                      <div className="space-y-4">
                        {/* 测试摘要 */}
                        <div className="bg-gray-50 rounded-lg p-4">
                          <div className="grid grid-cols-4 gap-4 text-center">
                            <div>
                              <div className="text-2xl font-bold text-gray-800">
                                {testResults.summary.total_tests}
                              </div>
                              <div className="text-xs text-gray-600">总测试</div>
                            </div>
                            <div>
                              <div className="text-2xl font-bold text-green-600">
                                {testResults.summary.passed_tests}
                              </div>
                              <div className="text-xs text-gray-600">通过</div>
                            </div>
                            <div>
                              <div className="text-2xl font-bold text-red-600">
                                {testResults.summary.failed_tests}
                              </div>
                              <div className="text-xs text-gray-600">失败</div>
                            </div>
                            <div>
                              <div className="text-2xl font-bold text-blue-600">
                                {testResults.summary.pass_rate}%
                              </div>
                              <div className="text-xs text-gray-600">通过率</div>
                            </div>
                          </div>
                        </div>

                        {/* 测试详情 */}
                        <div className="space-y-3">
                          {testResults.test_results.map((test: TestResult) => (
                            <div
                              key={test.test_case_id}
                              className={`border rounded-lg p-4 ${
                                test.passed ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'
                              }`}
                            >
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                  {test.passed ? (
                                    <CheckCircle className="w-5 h-5 text-green-500" />
                                  ) : (
                                    <XCircle className="w-5 h-5 text-red-500" />
                                  )}
                                  <span className="font-medium">
                                    测试用例 #{test.test_case_id}
                                  </span>
                                </div>
                                <span className="text-sm text-gray-500">
                                  {test.execution_time.toFixed(2)}ms
                                </span>
                              </div>
                              
                              {!test.passed && (
                                <div className="space-y-2 text-sm">
                                  <div>
                                    <span className="font-medium">期望输出：</span>
                                    <pre className="bg-white p-2 rounded mt-1 font-mono">
                                      {test.expected_output}
                                    </pre>
                                  </div>
                                  <div>
                                    <span className="font-medium">实际输出：</span>
                                    <pre className="bg-white p-2 rounded mt-1 font-mono">
                                      {test.actual_output}
                                    </pre>
                                  </div>
                                  {test.error_message && (
                                    <div className="text-red-600">
                                      错误: {test.error_message}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="text-center text-gray-500 py-8">
                        点击"测试"按钮运行所有测试用例
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default ProblemSolver;
