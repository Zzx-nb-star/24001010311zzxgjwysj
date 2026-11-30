# 数据库记录（追加写入）

<!-- 姓名：张梓轩 | 学号：24001010311 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash -->

> 说明：仅凭本文件即可在新机器上完整重建数据库。执行顺序：0 → 1 → 2。

## 0. 初始化数据库
- 执行时间：2026-11-30 15:56
```sql
CREATE DATABASE IF NOT EXISTS zhang_web_db
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;
```

## 1. 创建桌游介绍表 zhang_boardgame
- 执行时间：2026-11-30 16:01
```sql
USE zhang_web_db;

CREATE TABLE IF NOT EXISTS zhang_boardgame (
  zhang_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  zhang_name VARCHAR(50) NOT NULL COMMENT '中文名称',
  zhang_en_name VARCHAR(80) NOT NULL DEFAULT '' COMMENT '外文名称',
  zhang_region VARCHAR(20) NOT NULL COMMENT '流派：中国 / 世界',
  zhang_players VARCHAR(30) NOT NULL COMMENT '建议人数',
  zhang_duration VARCHAR(30) NOT NULL COMMENT '单局时长',
  zhang_difficulty VARCHAR(20) NOT NULL COMMENT '难度',
  zhang_year VARCHAR(40) NOT NULL DEFAULT '' COMMENT '起源年代',
  zhang_summary VARCHAR(255) NOT NULL COMMENT '一句话简介',
  zhang_rules TEXT NOT NULL COMMENT '玩法规则',
  zhang_history TEXT NOT NULL COMMENT '历史与趣闻',
  zhang_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (zhang_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='经典桌游介绍表';
```

## 2. 插入 8 条桌游测试数据
- 执行时间：2026-11-30 16:01
```sql
USE zhang_web_db;

INSERT INTO zhang_boardgame
  (zhang_name, zhang_en_name, zhang_region, zhang_players, zhang_duration,
   zhang_difficulty, zhang_year, zhang_summary, zhang_rules, zhang_history)
VALUES
('中国象棋', 'Xiangqi / Chinese Chess', '中国', '2 人', '15–60 分钟', '中等', '唐宋时期定型',
 '以楚河汉界为界，双方各执十六子对弈的东方象棋。',
 '棋盘由九列十行组成，中间为楚河汉界。车走直线、马走日字、象飞田字、士走斜线守九宫、将帅不出九宫，炮需隔一子吃子，兵卒过河后可横走。以将死对方将帅或逼其无子可动为胜。',
 '象棋由古代六博、象戏逐步演变，宋代基本定型，明清时期在民间广为流传，如今是全国智力运动会与亚运会的正式比赛项目。'),
('围棋', 'Go', '中国', '2 人', '30 分钟–数小时', '高', '相传起源于尧舜时期',
 '黑先白后交替落子，以围地多少决定胜负的棋类之祖。',
 '在 19 路棋盘上交替落子，子周围相邻空点称为气，气尽即被提子。禁止落子后自杀与立即回提的劫争。双方连续停一手即终局，按中国规则计算围空加棋子数决定胜负。',
 '围棋已有四千多年历史，南北朝时期传入朝鲜半岛，唐代传入日本，2016 年 AlphaGo 与李世石的人机大战让这项古老游戏再次成为全球焦点。'),
('五子棋', 'Gomoku', '中国', '2 人', '3–10 分钟', '低', '起源于古代中国',
 '先连成五子者胜，规则简单却变化无穷。',
 '在 15 路棋盘上黑先白后轮流落子，横、竖、斜任意方向先连成五子者获胜。正式比赛对黑棋设有禁手规则，如三三、四四与长连禁手，以平衡先手优势。',
 '五子棋由围棋与民间连珠游戏演化而来，规则简明易学，是校园与家庭中最常见的两人对弈游戏之一。'),
('麻将', 'Mahjong', '中国', '4 人', '30–120 分钟', '中等', '19 世纪中叶成型于江浙',
 '四人围坐摸打组合，以和牌取胜的国民牌戏。',
 '使用 136 张牌，每人起手 13 张，轮流摸牌并打出一张。可通过吃、碰、杠组合牌型，组成四组面子加一对将后即可和牌。不同地区规则差异较大，常见有国标、广东、四川等玩法。',
 '麻将由马吊牌、叶子戏等古代牌戏演变而来，清末在江浙一带定型并迅速流行，如今已成为华人世界最具代表性的休闲牌类游戏。'),
('国际象棋', 'Chess', '世界', '2 人', '20–120 分钟', '中等', '约 15 世纪定型',
 '六十四格棋盘上的王者之战，全球普及度最高的棋类。',
 '棋盘为 8×8 方格，双方各十六子。王、后、车、象、马、兵走法各异，另有王车易位、吃过路兵与兵升变等特殊规则。以将死对方王为胜，无法应将则为负或和棋。',
 '国际象棋源自印度恰图兰卡，经波斯传入阿拉伯世界，15 世纪在欧洲定型为现代规则，现为奥运会之外的全球性智力运动。'),
('UNO', 'UNO', '世界', '2–10 人', '10–30 分钟', '低', '1971 年由 Merle Robbins 发明',
 '数字与颜色匹配的纸牌游戏，一句 UNO 点燃全场。',
 '每人发 7 张牌，按出牌堆顶牌的颜色或数字接牌。功能牌包括跳过、反转、加二、万能与加四。剩余最后一张牌时必须喊出 UNO，先出完手牌者获胜。',
 '1971 年由美国理发师 Merle Robbins 为家庭娱乐设计，1992 年被美泰公司收购后风靡全球，是聚会桌上出场率最高的纸牌游戏之一。'),
('大富翁', 'Monopoly', '世界', '2–6 人', '60–180 分钟', '低', '1935 年正式发行',
 '掷骰买地、收租建房，体验地产大亨的兴衰。',
 '玩家掷骰子在棋盘上前进，落在无主地产可购买，落在他人地产需付租金。通过盖房提升租金，抽取机会与命运卡触发随机事件。资金耗尽即破产出局，最后存活者获胜。',
 '其前身是 1903 年 Elizabeth Magie 设计的地主游戏，1935 年由 Parker Brothers 正式发行，现已成为全球销量最高的商业桌游之一。'),
('狼人杀', 'Werewolf', '世界', '6–18 人', '20–60 分钟', '中等', '1986 年由 Dmitry Davidoff 设计',
 '村民与狼人昼夜博弈的社交推理游戏。',
 '游戏分为夜晚与白天。夜晚狼人共同选择击杀目标，预言家查验身份，女巫决定是否用药；白天全体发言并投票放逐可疑玩家。好人阵营放逐全部狼人获胜，狼人阵营消灭全部好人获胜。',
 '1986 年由莫斯科大学心理学教师 Dmitry Davidoff 设计为黑手党游戏，后衍生出狼人杀版本，并因综艺节目与线下桌游吧的流行而广为人知。');
```
