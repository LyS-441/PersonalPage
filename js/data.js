window.MUSEUM_DATA = {
  museum: {
    name: "兴趣博物馆",
    curator: "你的名字",
    intro:
      "你好，我是这座博物馆的馆长。这里不陈列简历，也不陈列作品，只陈列那些让我愿意反复回去的东西——读过的书、看过的电影、玩过的游戏。",
    motto: "读过的、看过的、玩过的，组成了现在的我。",
    about: [
      "这座博物馆很小，只有一个人、一间展厅、几件展品。",
      "建馆的初衷很简单：把散落在书架、播放记录和游戏库里的东西收拢到一处。书读过就合上，电影看完就散场，游戏通关就卸载，但它们留下的东西不该跟着消失。",
      "这里不追求数量，也不打算变成一份清单。每一件展品都是反复回去过的，所以值得一个编号。"
    ]
  },

  categories: [
    { id: "book", label: "书籍", code: "书" },
    { id: "film", label: "电影", code: "影" },
    { id: "game", label: "游戏", code: "戏" }
  ],

  covers: [
    { src: "assets/covers/book-1.jpg", label: "书堆与钢笔" },
    { src: "assets/covers/book-2.jpg", label: "灯下夜读" },
    { src: "assets/covers/book-3.jpg", label: "放大镜与旧书" },
    { src: "assets/covers/film-1.jpg", label: "放映机" },
    { src: "assets/covers/film-2.jpg", label: "丝绒幕布" },
    { src: "assets/covers/film-3.jpg", label: "胶片与票根" },
    { src: "assets/covers/game-1.jpg", label: "掌机与卡带" },
    { src: "assets/covers/game-2.jpg", label: "棋盘迷宫" },
    { src: "assets/covers/game-3.jpg", label: "方块城堡" }
  ],

  exhibits: [
    {
      category: "book",
      title: "潮汐与钟表匠",
      meta: "作者姓名 · 出版年份",
      cover: "assets/covers/book-1.jpg",
      note: "这是一段示例介绍。写两三句话说说它哪里打动你，以及为什么值得反复回去。",
      sample: true
    },
    {
      category: "book",
      title: "雨天的植物学",
      meta: "作者姓名 · 出版年份",
      cover: "assets/covers/book-2.jpg",
      note: "这是一段示例介绍。可以写它陪伴你的某个时刻，或者它改变了你看待某件事的方式。",
      sample: true
    },
    {
      category: "film",
      title: "第七号放映室",
      meta: "导演姓名 · 年份",
      cover: "assets/covers/film-1.jpg",
      note: "这是一段示例介绍。写两三句话说说它哪里打动你，以及为什么值得反复回去。",
      sample: true
    },
    {
      category: "film",
      title: "夏末的慢船",
      meta: "导演姓名 · 年份",
      cover: "assets/covers/film-2.jpg",
      note: "这是一段示例介绍。可以写你是在什么场合看的，以及它留给你的是什么。",
      sample: true
    },
    {
      category: "game",
      title: "方块与远山",
      meta: "开发商 · 年份",
      cover: "assets/covers/game-1.jpg",
      note: "这是一段示例介绍。写两三句话说说它哪里打动你，以及为什么值得反复回去。",
      sample: true
    },
    {
      category: "game",
      title: "无名群岛",
      meta: "开发商 · 年份",
      cover: "assets/covers/game-2.jpg",
      note: "这是一段示例介绍。可以写你在这个世界里做过最难忘的一件事。",
      sample: true
    }
  ]
};
