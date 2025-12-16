# listOutfits 云函数使用说明

## 功能描述
获取穿搭列表，支持性别、标签、场景、关键词筛选和分页。

## 入参说明

| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| gender | string | 'all' | 性别：'male' / 'female' / 'all' |
| tags | string[] | [] | 标签数组（包含任意一个即可） |
| scene | string | null | 场景（精确匹配） |
| keyword | string | null | 关键词（模糊匹配 title 或 tags） |
| page | number | 1 | 页码（从1开始） |
| pageSize | number | 10 | 每页数量 |

## 调用示例

```javascript
// 示例1: 获取所有穿搭
const res = await wx.cloud.callFunction({
  name: 'listOutfits',
  data: {
    gender: 'all',
    page: 1,
    pageSize: 10
  }
})

// 示例2: 筛选女性+夏季穿搭
const res = await wx.cloud.callFunction({
  name: 'listOutfits',
  data: {
    gender: 'female',
    tags: ['夏季'],
    page: 1,
    pageSize: 10
  }
})

// 示例3: 关键词搜索
const res = await wx.cloud.callFunction({
  name: 'listOutfits',
  data: {
    keyword: '蓬蓬裙',
    page: 1,
    pageSize: 10
  }
})
```

## 返回格式

```javascript
{
  code: 0,
  data: {
    list: [...],      // 穿搭数组
    page: 1,
    pageSize: 10,
    hasMore: true     // 是否还有下一页
  }
}
```

## 查询规则
1. ✅ 只返回 status === 'approved' 的穿搭
2. ✅ gender !== 'all' 时按性别精确筛选
3. ✅ tags 数组包含任意一个标签即匹配（OR 关系）
4. ✅ scene 精确匹配
5. ✅ keyword 在 title 或 tags 中模糊匹配
6. ✅ 按 createdAt 倒序排序
7. ✅ 使用 skip + limit 分页

## 数据库索引建议
```
- status (升序)
- gender (升序)  
- createdAt (降序)
- 组合索引: status + gender + createdAt
```
