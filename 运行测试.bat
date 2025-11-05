@echo off
chcp 65001 >nul
echo ================================
echo 思维评估模块测试
echo ================================
echo.

echo [1/2] 运行核心功能测试...
echo.
python test_assessment.py
echo.

echo.
echo [2/2] 运行API端到端测试...
echo.
python test_assessment_api.py

echo.
echo ================================
echo 测试完成！
echo ================================
echo.
echo 查看详细报告: 思维评估模块测试报告.md
echo.

pause






