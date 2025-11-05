@echo off
chcp 65001 >nul
echo ================================
echo 题目API测试脚本
echo ================================
echo.

echo [1/3] 正在登录获取Token...
powershell -Command "$loginData = @{username='student_demo'; password='demo123'} | ConvertTo-Json; $response = Invoke-RestMethod -Uri 'http://localhost:8000/api/auth/login' -Method Post -Body $loginData -ContentType 'application/json'; $token = $response.access_token; Write-Output \"Token获取成功: $($token.Substring(0,50))...\"; $env:API_TOKEN = $token; [System.Environment]::SetEnvironmentVariable('API_TOKEN', $token, 'Process'); $token | Out-File -FilePath 'temp_token.txt' -Encoding utf8"

echo.
echo [2/3] 正在获取题目列表...
powershell -Command "$token = Get-Content 'temp_token.txt' -Encoding utf8; $headers = @{Authorization=\"Bearer $token\"}; $response = Invoke-RestMethod -Uri 'http://localhost:8000/api/problems' -Method Get -Headers $headers; Write-Output \"题目总数: $($response.total)\"; Write-Output \"当前页: $($response.page)\"; Write-Output \"\"; foreach($p in $response.problems) { Write-Output \"题目 $($p.id): 难度=$($p.difficulty), 类型=$($p.problem_type)\" }"

echo.
echo [3/3] 正在获取随机题目...
powershell -Command "$token = Get-Content 'temp_token.txt' -Encoding utf8; $headers = @{Authorization=\"Bearer $token\"}; $response = Invoke-RestMethod -Uri 'http://localhost:8000/api/problems/random/one' -Method Get -Headers $headers; Write-Output \"随机题目ID: $($response.id)\"; Write-Output \"难度: $($response.difficulty)\"; Write-Output \"思维重点: $($response.thinking_focus)\""

echo.
echo ================================
echo 测试完成！
echo ================================

del temp_token.txt 2>nul

pause






