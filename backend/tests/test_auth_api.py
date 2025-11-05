def test_register_and_login(client):
    # 注册新用户
    payload = {
        "username": "user1",
        "email": "user1@example.com",
        "password": "P@ssword123",
        "role": "student",
    }
    resp = client.post("/api/auth/register", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert "access_token" in data
    assert data["user"]["username"] == "user1"

    # 使用注册信息登录
    resp2 = client.post("/api/auth/login", json={
        "username": "user1",
        "password": "P@ssword123"
    })
    assert resp2.status_code == 200
    data2 = resp2.json()
    assert "access_token" in data2