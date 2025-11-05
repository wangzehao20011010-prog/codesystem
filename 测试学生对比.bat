@echo off
chcp 65001 >nul
echo ====================================
echo 测试学生对比API
echo ====================================
echo.

echo 1. 测试获取学生列表...
curl -X GET "http://localhost:8000/api/teaching/students?page_size=10" ^
  -H "Content-Type: application/json"
echo.
echo.

echo 2. 如果需要测试对比（需要先获取学生ID）...
echo 示例: curl -X GET "http://localhost:8000/api/teaching/students/compare?student_ids=1,2"
echo.

pause

