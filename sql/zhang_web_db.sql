/* ============================================================
   姓名：张梓轩 | 学号：24001010311 | 时间：2026-12-03
   大模型：DeepSeek-V4.1-Flash
   文件：sql/zhang_web_db.sql
   说明：经典桌游介绍网页 —— 数据库完整重建脚本（UTF-8 无 BOM）
         在新机器上导入本文件即可得到完整数据库与测试数据。
         脚本可重复执行：已存在的表/数据不会被重复创建或插入。
   ============================================================ */

SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS zhang_web_db
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;

USE zhang_web_db;

/* ------------------------------------------------------------
   1. 桌游分类表 zhang_category
   ------------------------------------------------------------ */
CREATE TABLE IF NOT EXISTS zhang_category (
  zhang_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  zhang_name VARCHAR(30) NOT NULL COMMENT '分类名称',
  zhang_en_name VARCHAR(60) NOT NULL DEFAULT '' COMMENT '分类英文名',
  zhang_desc VARCHAR(255) NOT NULL DEFAULT '' COMMENT '分类描述',
  zhang_sort INT NOT NULL DEFAULT 0 COMMENT '排序值',
  zhang_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (zhang_id),
  UNIQUE KEY uk_zhang_category_name (zhang_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='桌游分类表';

INSERT IGNORE INTO zhang_category
  (zhang_id, zhang_name, zhang_en_name, zhang_desc, zhang_sort, zhang_created_at)
VALUES
(1, '棋类对弈', 'Category of Chess', '以棋盘为战场，讲究计算、布局与临场应变的传统对弈游戏。', 1, '2026-11-20 09:00:00'),
(2, '纸牌游戏', 'Card Games', '以纸牌为道具，依靠牌型组合与出牌技巧展开的休闲游戏。', 2, '2026-11-20 09:00:00'),
(3, '社交推理', 'Social Deduction', '通过发言、伪装与逻辑推理找出隐藏阵营的多人互动游戏。', 3, '2026-11-20 09:00:00'),
(4, '交易经营', 'Trading & Building', '围绕买卖、投资与资源经营展开，体验财富积累与博弈的游戏。', 4, '2026-11-20 09:00:00'),
(5, '亲子家庭', 'Family', '规则简单、节奏轻快，适合家长与孩子共同参与的欢乐游戏。', 5, '2026-11-20 09:00:00'),
(6, '竞技赛事', 'Competitive', '具备成熟赛制与规则体系，常用于正式比赛与智力运动的项目。', 6, '2026-11-20 09:00:00'),
(7, '骰子游戏', 'Dice Games', '以掷骰结果推动进程，兼具运气与策略的随机性游戏。', 7, '2026-11-20 09:00:00'),
(8, '历史文化', 'History & Culture', '承载地域文化与历史记忆，具有深厚底蕴的经典桌面游戏。', 8, '2026-11-20 09:00:00');

/* ------------------------------------------------------------
   2. 桌游介绍表 zhang_boardgame（含分类、封面、浏览量字段）
   ------------------------------------------------------------ */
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
  zhang_category_id INT UNSIGNED NULL COMMENT '分类ID（关联 zhang_category）',
  zhang_cover VARCHAR(120) NOT NULL DEFAULT '' COMMENT '封面相对路径',
  zhang_views INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '浏览量',
  zhang_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (zhang_id),
  KEY zhang_idx_category (zhang_category_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='经典桌游介绍表';

/* 兼容已建库：为旧版 zhang_boardgame 补齐新增字段与索引（可重复执行） */
DROP PROCEDURE IF EXISTS zhang_ensure_boardgame_columns;
DELIMITER $$
CREATE PROCEDURE zhang_ensure_boardgame_columns()
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.COLUMNS
                 WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'zhang_boardgame'
                   AND COLUMN_NAME = 'zhang_category_id') THEN
    ALTER TABLE zhang_boardgame
      ADD COLUMN zhang_category_id INT UNSIGNED NULL COMMENT '分类ID（关联 zhang_category）' AFTER zhang_history;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.COLUMNS
                 WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'zhang_boardgame'
                   AND COLUMN_NAME = 'zhang_cover') THEN
    ALTER TABLE zhang_boardgame
      ADD COLUMN zhang_cover VARCHAR(120) NOT NULL DEFAULT '' COMMENT '封面相对路径' AFTER zhang_category_id;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.COLUMNS
                 WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'zhang_boardgame'
                   AND COLUMN_NAME = 'zhang_views') THEN
    ALTER TABLE zhang_boardgame
      ADD COLUMN zhang_views INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '浏览量' AFTER zhang_cover;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.STATISTICS
                 WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'zhang_boardgame'
                   AND INDEX_NAME = 'zhang_idx_category') THEN
    ALTER TABLE zhang_boardgame ADD INDEX zhang_idx_category (zhang_category_id);
  END IF;
END$$
DELIMITER ;
CALL zhang_ensure_boardgame_columns();
DROP PROCEDURE zhang_ensure_boardgame_columns;

/* 仅在桌游表为空时插入 8 条基础数据（避免重复执行时产生重复行） */
SET @zhang_bg_count = (SELECT COUNT(*) FROM zhang_boardgame);

INSERT INTO zhang_boardgame
  (zhang_name, zhang_en_name, zhang_region, zhang_players, zhang_duration,
   zhang_difficulty, zhang_year, zhang_summary, zhang_rules, zhang_history)
SELECT t.zhang_name, t.zhang_en_name, t.zhang_region, t.zhang_players, t.zhang_duration,
       t.zhang_difficulty, t.zhang_year, t.zhang_summary, t.zhang_rules, t.zhang_history
FROM (
  SELECT '中国象棋' AS zhang_name, 'Xiangqi / Chinese Chess' AS zhang_en_name,
         '中国' AS zhang_region, '2 人' AS zhang_players, '15–60 分钟' AS zhang_duration,
         '中等' AS zhang_difficulty, '唐宋时期定型' AS zhang_year,
         '以楚河汉界为界，双方各执十六子对弈的东方象棋。' AS zhang_summary,
         '棋盘由九列十行组成，中间为楚河汉界。车走直线、马走日字、象飞田字、士走斜线守九宫、将帅不出九宫，炮需隔一子吃子，兵卒过河后可横走。以将死对方将帅或逼其无子可动为胜。' AS zhang_rules,
         '象棋由古代六博、象戏逐步演变，宋代基本定型，明清时期在民间广为流传，如今是全国智力运动会与亚运会的正式比赛项目。' AS zhang_history
  UNION ALL SELECT '围棋', 'Go', '中国', '2 人', '30 分钟–数小时', '高', '相传起源于尧舜时期',
         '黑先白后交替落子，以围地多少决定胜负的棋类之祖。',
         '在 19 路棋盘上交替落子，子周围相邻空点称为气，气尽即被提子。禁止落子后自杀与立即回提的劫争。双方连续停一手即终局，按中国规则计算围空加棋子数决定胜负。',
         '围棋已有四千多年历史，南北朝时期传入朝鲜半岛，唐代传入日本，2016 年 AlphaGo 与李世石的人机大战让这项古老游戏再次成为全球焦点。'
  UNION ALL SELECT '五子棋', 'Gomoku', '中国', '2 人', '3–10 分钟', '低', '起源于古代中国',
         '先连成五子者胜，规则简单却变化无穷。',
         '在 15 路棋盘上黑先白后轮流落子，横、竖、斜任意方向先连成五子者获胜。正式比赛对黑棋设有禁手规则，如三三、四四与长连禁手，以平衡先手优势。',
         '五子棋由围棋与民间连珠游戏演化而来，规则简明易学，是校园与家庭中最常见的两人对弈游戏之一。'
  UNION ALL SELECT '麻将', 'Mahjong', '中国', '4 人', '30–120 分钟', '中等', '19 世纪中叶成型于江浙',
         '四人围坐摸打组合，以和牌取胜的国民牌戏。',
         '使用 136 张牌，每人起手 13 张，轮流摸牌并打出一张。可通过吃、碰、杠组合牌型，组成四组面子加一对将后即可和牌。不同地区规则差异较大，常见有国标、广东、四川等玩法。',
         '麻将由马吊牌、叶子戏等古代牌戏演变而来，清末在江浙一带定型并迅速流行，如今已成为华人世界最具代表性的休闲牌类游戏。'
  UNION ALL SELECT '国际象棋', 'Chess', '世界', '2 人', '20–120 分钟', '中等', '约 15 世纪定型',
         '六十四格棋盘上的王者之战，全球普及度最高的棋类。',
         '棋盘为 8×8 方格，双方各十六子。王、后、车、象、马、兵走法各异，另有王车易位、吃过路兵与兵升变等特殊规则。以将死对方王为胜，无法应将则为负或和棋。',
         '国际象棋源自印度恰图兰卡，经波斯传入阿拉伯世界，15 世纪在欧洲定型为现代规则，现为奥运会之外的全球性智力运动。'
  UNION ALL SELECT 'UNO', 'UNO', '世界', '2–10 人', '10–30 分钟', '低', '1971 年由 Merle Robbins 发明',
         '数字与颜色匹配的纸牌游戏，一句 UNO 点燃全场。',
         '每人发 7 张牌，按出牌堆顶牌的颜色或数字接牌。功能牌包括跳过、反转、加二、万能与加四。剩余最后一张牌时必须喊出 UNO，先出完手牌者获胜。',
         '1971 年由美国理发师 Merle Robbins 为家庭娱乐设计，1992 年被美泰公司收购后风靡全球，是聚会桌上出场率最高的纸牌游戏之一。'
  UNION ALL SELECT '大富翁', 'Monopoly', '世界', '2–6 人', '60–180 分钟', '低', '1935 年正式发行',
         '掷骰买地、收租建房，体验地产大亨的兴衰。',
         '玩家掷骰子在棋盘上前进，落在无主地产可购买，落在他人地产需付租金。通过盖房提升租金，抽取机会与命运卡触发随机事件。资金耗尽即破产出局，最后存活者获胜。',
         '其前身是 1903 年 Elizabeth Magie 设计的地主游戏，1935 年由 Parker Brothers 正式发行，现已成为全球销量最高的商业桌游之一。'
  UNION ALL SELECT '狼人杀', 'Werewolf', '世界', '6–18 人', '20–60 分钟', '中等', '1986 年由 Dmitry Davidoff 设计',
         '村民与狼人昼夜博弈的社交推理游戏。',
         '游戏分为夜晚与白天。夜晚狼人共同选择击杀目标，预言家查验身份，女巫决定是否用药；白天全体发言并投票放逐可疑玩家。好人阵营放逐全部狼人获胜，狼人阵营消灭全部好人获胜。',
         '1986 年由莫斯科大学心理学教师 Dmitry Davidoff 设计为黑手党游戏，后衍生出狼人杀版本，并因综艺节目与线下桌游吧的流行而广为人知。'
) AS t
WHERE @zhang_bg_count = 0;

/* 回填分类、封面与浏览量（按名称匹配，可重复执行） */
UPDATE zhang_boardgame SET zhang_category_id = 1, zhang_cover = 'images/zhang_game_xiangqi.jpg',  zhang_views = 1286 WHERE zhang_name = '中国象棋';
UPDATE zhang_boardgame SET zhang_category_id = 1, zhang_cover = 'images/zhang_game_go.jpg',       zhang_views = 964  WHERE zhang_name = '围棋';
UPDATE zhang_boardgame SET zhang_category_id = 5, zhang_cover = 'images/zhang_game_gomoku.jpg',   zhang_views = 1520 WHERE zhang_name = '五子棋';
UPDATE zhang_boardgame SET zhang_category_id = 2, zhang_cover = 'images/zhang_game_mahjong.jpg',  zhang_views = 1103 WHERE zhang_name = '麻将';
UPDATE zhang_boardgame SET zhang_category_id = 6, zhang_cover = 'images/zhang_game_chess.jpg',    zhang_views = 742  WHERE zhang_name = '国际象棋';
UPDATE zhang_boardgame SET zhang_category_id = 2, zhang_cover = 'images/zhang_game_uno.jpg',      zhang_views = 1338 WHERE zhang_name = 'UNO';
UPDATE zhang_boardgame SET zhang_category_id = 4, zhang_cover = 'images/zhang_game_monopoly.jpg', zhang_views = 895  WHERE zhang_name = '大富翁';
UPDATE zhang_boardgame SET zhang_category_id = 3, zhang_cover = 'images/zhang_game_werewolf.jpg', zhang_views = 1210 WHERE zhang_name = '狼人杀';

/* ------------------------------------------------------------
   3. 用户表 zhang_user（密码为 MD5 32 位小写）
   ------------------------------------------------------------ */
CREATE TABLE IF NOT EXISTS zhang_user (
  zhang_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  zhang_username VARCHAR(30) NOT NULL COMMENT '登录用户名',
  zhang_password CHAR(32) NOT NULL COMMENT '密码（MD5）',
  zhang_nickname VARCHAR(30) NOT NULL COMMENT '昵称',
  zhang_avatar VARCHAR(120) NOT NULL DEFAULT '' COMMENT '头像相对路径',
  zhang_bio VARCHAR(255) NOT NULL DEFAULT '' COMMENT '个人简介',
  zhang_role ENUM('user','admin') NOT NULL DEFAULT 'user' COMMENT '角色',
  zhang_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  PRIMARY KEY (zhang_id),
  UNIQUE KEY uk_zhang_user_username (zhang_username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='用户表';

INSERT IGNORE INTO zhang_user
  (zhang_id, zhang_username, zhang_password, zhang_nickname, zhang_avatar, zhang_bio, zhang_role, zhang_created_at)
VALUES
(1, 'admin',       '0192023a7bbd73250516f069df18b500', '管理员',           '', '桌游站点的维护者，负责内容审核与分类整理。', 'admin', '2026-11-20 09:30:00'),
(2, 'zhangzixuan', 'e10adc3949ba59abbe56e057f20f883e', '张梓轩',           '', '热爱中国象棋与围棋，喜欢研究棋谱和开局定式。', 'user',  '2026-11-21 10:15:00'),
(3, 'laowang',     'e10adc3949ba59abbe56e057f20f883e', '老王',             '', '单位午休五子棋常胜将军，偶尔也玩玩纸牌。', 'user',  '2026-11-23 14:20:00'),
(4, 'xiaoli',      'e10adc3949ba59abbe56e057f20f883e', '小李',             '', '两个孩子的爸爸，周末最爱陪家人玩大富翁。', 'user',  '2026-11-24 19:05:00'),
(5, 'qiyou',       'e10adc3949ba59abbe56e057f20f883e', '棋友阿杰',         '', '国际象棋与围棋双修，常年混迹各类线上棋室。', 'user',  '2026-11-26 11:40:00'),
(6, 'mahjongfan',  'e10adc3949ba59abbe56e057f20f883e', '麻将从入门到精通', '', '川麻爱好者，血战到底从不缺席。', 'user',  '2026-11-28 20:10:00'),
(7, 'werewolfking', 'e10adc3949ba59abbe56e057f20f883e', '狼王',             '', '线下狼人杀资深玩家，擅长悍跳与带节奏。', 'user',  '2026-11-30 21:00:00'),
(8, 'uno_master',  'e10adc3949ba59abbe56e057f20f883e', 'UNO 大师',         '', '聚会气氛担当，UNO 加四牌从不手软。', 'user',  '2026-12-02 16:25:00');

/* ------------------------------------------------------------
   4. 评论表 zhang_comment
   ------------------------------------------------------------ */
CREATE TABLE IF NOT EXISTS zhang_comment (
  zhang_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  zhang_game_id INT UNSIGNED NOT NULL COMMENT '桌游ID',
  zhang_user_id INT UNSIGNED NOT NULL COMMENT '用户ID',
  zhang_content VARCHAR(500) NOT NULL COMMENT '评论内容',
  zhang_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '评论时间',
  PRIMARY KEY (zhang_id),
  KEY zhang_idx_comment_game (zhang_game_id),
  KEY zhang_idx_comment_user (zhang_user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='桌游评论表';

SET @zhang_comment_count = (SELECT COUNT(*) FROM zhang_comment);

INSERT INTO zhang_comment
  (zhang_game_id, zhang_user_id, zhang_content, zhang_created_at)
SELECT t.zhang_game_id, t.zhang_user_id, t.zhang_content, t.zhang_created_at
FROM (
  SELECT 1 AS zhang_game_id, 2 AS zhang_user_id, '中局搏杀太刺激了，楚河汉界之间步步惊心，一着不慎就满盘皆输。' AS zhang_content, '2026-11-22 10:12:00' AS zhang_created_at
  UNION ALL SELECT 2, 5, '围棋入门容易精通难，看高手对局真是一种享受，布局和官子都值得反复琢磨。', '2026-11-23 15:30:00'
  UNION ALL SELECT 3, 3, '午休时间跟同事来几盘五子棋，节奏刚刚好，输赢都不耽误下午上班。', '2026-11-25 12:45:00'
  UNION ALL SELECT 4, 6, '四川麻将血战到底，一局下来手心全是汗，自摸清一色那叫一个爽。', '2026-11-27 20:18:00'
  UNION ALL SELECT 5, 5, '王车易位用好了真的能扭转局势，建议新手早点把它练熟。', '2026-11-28 21:06:00'
  UNION ALL SELECT 6, 8, '最后一张牌忘了喊 UNO，被罚摸两张，直接从胜利边缘翻车。', '2026-11-30 19:52:00'
  UNION ALL SELECT 7, 4, '小时候最爱的桌游，现在陪孩子玩又找回了童年，一家人能玩一下午。', '2026-12-01 14:08:00'
  UNION ALL SELECT 8, 7, '当狼人悍跳预言家，全场都被我带节奏，最后好人阵营集体懵圈。', '2026-12-02 22:35:00'
) AS t
WHERE @zhang_comment_count = 0;

/* ------------------------------------------------------------
   5. 收藏表 zhang_favorite（同一用户对同一桌游仅可收藏一次）
   ------------------------------------------------------------ */
CREATE TABLE IF NOT EXISTS zhang_favorite (
  zhang_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  zhang_user_id INT UNSIGNED NOT NULL COMMENT '用户ID',
  zhang_game_id INT UNSIGNED NOT NULL COMMENT '桌游ID',
  zhang_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '收藏时间',
  PRIMARY KEY (zhang_id),
  UNIQUE KEY uk_zhang_favorite_user_game (zhang_user_id, zhang_game_id),
  KEY zhang_idx_favorite_game (zhang_game_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='桌游收藏表';

INSERT IGNORE INTO zhang_favorite
  (zhang_id, zhang_user_id, zhang_game_id, zhang_created_at)
VALUES
(1, 2, 1, '2026-11-22 09:10:00'),
(2, 3, 6, '2026-11-25 12:50:00'),
(3, 4, 7, '2026-11-27 19:30:00'),
(4, 5, 2, '2026-11-28 10:05:00'),
(5, 6, 4, '2026-11-29 21:15:00'),
(6, 7, 8, '2026-12-01 22:40:00'),
(7, 8, 6, '2026-12-02 16:40:00'),
(8, 1, 5, '2026-12-02 17:10:00');

/* ============================================================
   重建完成
   ============================================================ */
