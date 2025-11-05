from sqlalchemy.orm import Session
from models.user import User, UserProfile
from models.problem import Problem, ProblemSet, ProblemTag, DifficultyLevel, ThinkingFocus, ProblemType
from models.assessment import AssessmentDimension
from services.thinking_engine import ThinkingDimension
from services.ai_integration import get_ai_service
from api.auth import hash_password
import asyncio

async def init_db(db: Session):
    """初始化数据库"""
    print("开始初始化数据库...")
    
    # 1. 创建默认管理员用户
    admin_user = db.query(User).filter(User.username == "admin").first()
    if not admin_user:
        from api.auth import hash_password
        admin_user = User(
            username="admin",
            email="admin@thinking-test.com",
            hashed_password=hash_password("admin123"),
            role="admin",
            full_name="系统管理员",
            is_active=True
        )
        db.add(admin_user)
        db.commit()
        db.refresh(admin_user)
        
        # 创建管理员档案
        admin_profile = UserProfile(user_id=admin_user.id)
        db.add(admin_profile)
        db.commit()
        
        print("创建默认管理员用户: admin / admin123")
    
    # 创建演示账户
    demo_users = [
        {"username": "student_demo", "email": "student_demo@thinking-test.com", "role": "student", "full_name": "学生演示"},
        {"username": "teacher_demo", "email": "teacher_demo@thinking-test.com", "role": "teacher", "full_name": "教师演示"},
    ]
    for demo in demo_users:
        existing_demo = db.query(User).filter(User.username == demo["username"]).first()
        if not existing_demo:
            user = User(
                username=demo["username"],
                email=demo["email"],
                hashed_password=hash_password("demo123"),
                role=demo["role"],
                full_name=demo["full_name"],
                is_active=True
            )
            db.add(user)
            db.commit()
            db.refresh(user)
            profile = UserProfile(user_id=user.id)
            db.add(profile)
            db.commit()
            print(f"创建演示用户: {demo['username']} / demo123")
    
    # 2. 创建思维评估维度
    await init_assessment_dimensions(db)
    
    # 3. 创建示例题目
    await init_sample_problems(db)
    
    # 4. 创建题目标签
    await init_problem_tags(db)
    
    print("数据库初始化完成！")

async def init_assessment_dimensions(db: Session):
    """初始化评估维度"""
    dimensions = [
        {
            "name": "问题抽象能力",
            "key": "problem_abstraction",
            "description": "将复杂问题分解为可处理子问题的能力",
            "category": "cognitive",
            "weight": 1.0
        },
        {
            "name": "算法选择能力", 
            "key": "algorithm_selection",
            "description": "选择合适算法解决问题的能力",
            "category": "practical",
            "weight": 1.0
        },
        {
            "name": "模型解释能力",
            "key": "model_interpretation", 
            "description": "理解和解释代码模型的能力",
            "category": "analytical",
            "weight": 1.0
        },
        {
            "name": "伦理思辨能力",
            "key": "ethical_reasoning",
            "description": "考虑代码伦理和社会影响的能力", 
            "category": "ethical",
            "weight": 1.0
        }
    ]
    
    for dim_data in dimensions:
        existing = db.query(AssessmentDimension).filter(
            AssessmentDimension.name == dim_data["name"]
        ).first()
        
        if not existing:
            dimension = AssessmentDimension(
                name=dim_data["name"],
                description=dim_data["description"],
                category=dim_data["category"],
                weight=dim_data["weight"],
                level_descriptions={
                    "beginner": "基础水平，需要大量练习",
                    "intermediate": "中等水平，有一定理解",
                    "advanced": "高级水平，理解深入",
                    "expert": "专家水平，能够指导他人"
                }
            )
            db.add(dimension)
    
    db.commit()
    print("初始化评估维度完成")

async def init_sample_problems(db: Session):
    """初始化示例题目"""
    sample_problems = [
        {
            "title": "两数之和",
            "difficulty": DifficultyLevel.EASY,
            "thinking_focus": ThinkingFocus.ALGORITHM_SELECTION,
            "problem_statement": "给定一个整数数组 nums 和一个整数目标值 target，请你在该数组中找出 和为目标值 target 的那两个整数，并返回它们的数组下标。",
            "input_format": "第一行输入一个整数 n，表示数组的长度。第二行输入 n 个整数，表示数组的元素。第三行输入目标值 target。",
            "output_format": "输出两个整数的下标，用空格分隔。如果有多种答案，输出任意一种即可。",
            "sample_input": "4\n2 7 11 15\n9",
            "sample_output": "0 1",
            "explanation": "因为 nums[0] + nums[1] == 9 ，返回 [0, 1]",
            "starter_code": """def two_sum(nums, target):
    # 请在这里实现你的代码
    pass

# 读取输入
n = int(input())
nums = list(map(int, input().split()))
target = int(input())

# 调用函数并输出结果
result = two_sum(nums, target)
print(result[0], result[1])""",
            "solution_code": """def two_sum(nums, target):
    # 使用哈希表存储已经遍历过的数字和对应的索引
    num_map = {}
    
    for i, num in enumerate(nums):
        complement = target - num
        
        # 如果补数已经在哈希表中，找到了答案
        if complement in num_map:
            return [num_map[complement], i]
        
        # 否则将当前数字和索引存入哈希表
        num_map[num] = i
    
    # 如果没有找到答案，返回空列表
    return []

# 读取输入
n = int(input())
nums = list(map(int, input().split()))
target = int(input())

# 调用函数并输出结果
result = two_sum(nums, target)
print(result[0], result[1])""",
            "tags": ["数组", "哈希表", "算法"],
            "category": "数组",
            "subcategory": "哈希表应用",
            "learning_objectives": [
                "理解哈希表的基本原理",
                "掌握空间换时间的算法思想",
                "提高算法效率分析能力"
            ],
            "assessment_criteria": {
                "problem_abstraction": 25,
                "algorithm_selection": 35,
                "model_interpretation": 25,
                "ethical_reasoning": 15
            },
            "expected_approaches": [
                "暴力法：双重循环检查所有可能的组合",
                "哈希表法：使用哈希表存储已访问元素",
                "排序法：先排序再使用双指针"
            ],
            "hints": [
                "考虑使用哈希表来存储已经遍历过的元素",
                "时间复杂度可以从O(n²)优化到O(n)",
                "空间换时间是常见的优化策略"
            ]
        },
        {
            "title": "字符串反转",
            "difficulty": DifficultyLevel.EASY,
            "thinking_focus": ThinkingFocus.MODEL_INTERPRETATION,
            "problem_statement": "编写一个函数，接受一个字符串作为输入，并返回该字符串的反转。要求函数具有良好的可读性和错误处理。",
            "input_format": "输入一个字符串 s。",
            "output_format": "输出反转后的字符串。",
            "sample_input": "hello",
            "sample_output": "olleh",
            "explanation": "将字符串 'hello' 反转为 'olleh'",
            "starter_code": """def reverse_string(s):
    # 请在这里实现字符串反转
    pass

# 读取输入
s = input().strip()

# 调用函数并输出结果
result = reverse_string(s)
print(result)""",
            "solution_code": """def reverse_string(s):
    '''
    反转输入的字符串
    
    Args:
        s: 输入字符串
        
    Returns:
        反转后的字符串
        
    Raises:
        TypeError: 如果输入不是字符串类型
    '''
    # 输入验证
    if not isinstance(s, str):
        raise TypeError("输入必须是字符串类型")
    
    # 处理空字符串情况
    if not s:
        return s
    
    # 使用Python的切片特性进行反转
    return s[::-1]

# 读取输入
s = input().strip()

# 调用函数并输出结果
try:
    result = reverse_string(s)
    print(result)
except TypeError as e:
    print(f"错误: {e}")""",
            "tags": ["字符串", "基础算法", "代码质量"],
            "category": "字符串",
            "subcategory": "基础操作",
            "learning_objectives": [
                "掌握字符串的基本操作",
                "提高代码的可读性和文档化",
                "学会添加适当的错误处理"
            ],
            "assessment_criteria": {
                "problem_abstraction": 20,
                "algorithm_selection": 20,
                "model_interpretation": 45,
                "ethical_reasoning": 15
            },
            "expected_approaches": [
                "使用字符串切片[::-1]",
                "使用reversed()函数",
                "手动实现反转算法"
            ],
            "hints": [
                "Python的字符串切片功能可以很简洁地实现反转",
                "考虑添加输入验证和错误处理",
                "编写清晰的文档字符串"
            ]
        },
        {
            "title": "数据隐私过滤器",
            "difficulty": DifficultyLevel.MEDIUM,
            "thinking_focus": ThinkingFocus.ETHICAL_REASONING,
            "problem_statement": "设计一个数据隐私过滤器，能够识别并脱敏个人信息。给定一个包含用户信息的文本，识别其中的敏感信息（如身份证号、手机号、邮箱等）并进行适当的脱敏处理。",
            "input_format": "输入一个包含用户信息的字符串。",
            "output_format": "输出脱敏后的字符串。",
            "sample_input": "张三的身份证号是110101199001011234，手机号是13800138000，邮箱是zhangsan@email.com",
            "sample_output": "张三的身份证号是1101**********1234，手机号是138****8000，邮箱是zh****@email.com",
            "explanation": "识别并脱敏了身份证号、手机号和邮箱等敏感信息",
            "starter_code": """import re

def privacy_filter(text):
    # 请在这里实现隐私过滤器
    pass

# 读取输入
text = input()

# 调用函数并输出结果
result = privacy_filter(text)
print(result)""",
            "solution_code": """import re

def privacy_filter(text):
    '''
    数据隐私过滤器，识别并脱敏个人信息
    
    Args:
        text: 包含个人信息的文本
        
    Returns:
        脱敏后的文本
    '''
    result = text
    
    # 身份证号脱敏 (保留前4位和后4位)
    id_pattern = r'\d{17}[\dXx]'
    result = re.sub(id_pattern, lambda m: m.group()[:4] + '*' * 10 + m.group()[-4:], result)
    
    # 手机号脱敏 (保留前3位和后4位)
    phone_pattern = r'1[3-9]\d{9}'
    result = re.sub(phone_pattern, lambda m: m.group()[:3] + '*' * 4 + m.group()[-4:], result)
    
    # 邮箱脱敏 (保留前2位和域名)
    email_pattern = r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b'
    def mask_email(match):
        email = match.group()
        username, domain = email.split('@')
        if len(username) > 2:
            masked_username = username[:2] + '*' * (len(username) - 2)
        else:
            masked_username = username[0] + '*'
        return masked_username + '@' + domain
    
    result = re.sub(email_pattern, mask_email, result)
    
    return result

# 读取输入
text = input()

# 调用函数并输出结果
result = privacy_filter(text)
print(result)""",
            "tags": ["正则表达式", "数据隐私", "伦理编程"],
            "category": "数据处理",
            "subcategory": "隐私保护",
            "learning_objectives": [
                "理解数据隐私的重要性",
                "掌握正则表达式的使用",
                "培养负责任的编程态度"
            ],
            "assessment_criteria": {
                "problem_abstraction": 25,
                "algorithm_selection": 25,
                "model_interpretation": 25,
                "ethical_reasoning": 25
            },
            "expected_approaches": [
                "使用正则表达式识别敏感信息",
                "设计合适的脱敏策略",
                "考虑不同类型的敏感信息"
            ],
            "hints": [
                "使用正则表达式来识别不同格式的敏感信息",
                "脱敏时要保留部分信息以便验证",
                "考虑数据安全和隐私保护的最佳实践"
            ]
        }
    ]
    
    for problem_data in sample_problems:
        existing = db.query(Problem).filter(Problem.title == problem_data["title"]).first()
        
        if not existing:
            problem = Problem(
                title=problem_data["title"],
                description=problem_data["problem_statement"],
                problem_type=ProblemType.CODING,
                difficulty=problem_data["difficulty"],
                thinking_focus=problem_data["thinking_focus"],
                problem_statement=problem_data["problem_statement"],
                input_format=problem_data["input_format"],
                output_format=problem_data["output_format"],
                sample_input=problem_data["sample_input"],
                sample_output=problem_data["sample_output"],
                explanation=problem_data["explanation"],
                starter_code=problem_data["starter_code"],
                solution_code=problem_data["solution_code"],
                tags=problem_data["tags"],
                category=problem_data["category"],
                subcategory=problem_data["subcategory"],
                learning_objectives=problem_data["learning_objectives"],
                assessment_criteria=problem_data["assessment_criteria"],
                expected_approaches=problem_data["expected_approaches"],
                hints=problem_data["hints"],
                author_id=1,  # 管理员用户
                is_active=True
            )
            db.add(problem)
    
    db.commit()
    print("初始化示例题目完成")

async def init_problem_tags(db: Session):
    """初始化题目标签"""
    tags = [
        # 算法标签
        {"name": "数组", "description": "数组相关算法题目", "category": "data_structure"},
        {"name": "链表", "description": "链表相关算法题目", "category": "data_structure"},
        {"name": "哈希表", "description": "哈希表相关算法题目", "category": "data_structure"},
        {"name": "字符串", "description": "字符串处理相关题目", "category": "algorithm"},
        {"name": "排序", "description": "排序算法相关题目", "category": "algorithm"},
        {"name": "搜索", "description": "搜索算法相关题目", "category": "algorithm"},
        {"name": "动态规划", "description": "动态规划相关题目", "category": "algorithm"},
        {"name": "贪心算法", "description": "贪心算法相关题目", "category": "algorithm"},
        {"name": "递归", "description": "递归相关算法题目", "category": "algorithm"},
        {"name": "回溯", "description": "回溯算法相关题目", "category": "algorithm"},
        
        # 思维训练标签
        {"name": "问题抽象", "description": "训练问题抽象能力的题目", "category": "thinking"},
        {"name": "算法选择", "description": "训练算法选择能力的题目", "category": "thinking"},
        {"name": "模型解释", "description": "训练模型解释能力的题目", "category": "thinking"},
        {"name": "伦理思辨", "description": "训练伦理思辨能力的题目", "category": "thinking"},
        
        # 难度标签
        {"name": "入门", "description": "适合初学者的题目", "category": "difficulty"},
        {"name": "基础", "description": "基础难度的题目", "category": "difficulty"},
        {"name": "进阶", "description": "进阶难度的题目", "category": "difficulty"},
        {"name": "困难", "description": "困难难度的题目", "category": "difficulty"},
        
        # 应用场景标签
        {"name": "数据处理", "description": "数据处理相关题目", "category": "application"},
        {"name": "机器学习", "description": "机器学习相关题目", "category": "application"},
        {"name": "Web开发", "description": "Web开发相关题目", "category": "application"},
        {"name": "数据科学", "description": "数据科学相关题目", "category": "application"},
        {"name": "系统编程", "description": "系统编程相关题目", "category": "application"}
    ]
    
    for tag_data in tags:
        existing = db.query(ProblemTag).filter(ProblemTag.name == tag_data["name"]).first()
        
        if not existing:
            tag = ProblemTag(
                name=tag_data["name"],
                description=tag_data["description"],
                category=tag_data["category"]
            )
            db.add(tag)
    
    db.commit()
    print("初始化题目标签完成")