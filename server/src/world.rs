use crate::models::{
    CharacterClass, GameSnapshot, GroundDrop, InventoryItem, LootPreview, ServerInfo, ServerStatus,
    StatValue, WorldMonster,
};

pub fn servers() -> Vec<ServerInfo> {
    vec![
        ServerInfo {
            id: "ly-1".into(),
            name: "烈焰1服".into(),
            recommended: true,
            status: ServerStatus::Smooth,
        },
        ServerInfo {
            id: "ly-2".into(),
            name: "赤月2服".into(),
            recommended: false,
            status: ServerStatus::Busy,
        },
        ServerInfo {
            id: "ly-test".into(),
            name: "开发测试服".into(),
            recommended: false,
            status: ServerStatus::Maintenance,
        },
    ]
}

pub fn characters() -> Vec<CharacterClass> {
    vec![
        character(
            "warrior",
            "战士",
            "战神·无双",
            "近战爆发 · 高防御",
            "手持燃烧巨剑的黑金重甲战士。",
            50,
            32856,
            12580,
            1280,
            "#ffb33e",
            "烈火",
            "屠龙巨剑",
        ),
        character(
            "mage",
            "法师",
            "焰灵·红莲",
            "远程群攻 · 高爆发",
            "掌控火墙与雷电的赤金法师。",
            48,
            30120,
            6820,
            9680,
            "#ff4f7b",
            "火焰",
            "赤焰法杖",
        ),
        character(
            "taoist",
            "道士",
            "玄符·青冥",
            "召唤治疗 · 持续消耗",
            "驱使灵兽与符咒的东方玄术师。",
            49,
            31240,
            9180,
            5260,
            "#63e08b",
            "灵魂",
            "青冥魂幡",
        ),
    ]
}

pub fn snapshot(character_id: &str) -> GameSnapshot {
    let character = characters()
        .into_iter()
        .find(|item| item.id == character_id)
        .unwrap_or_else(|| {
            character(
                "warrior",
                "战士",
                "战神·无双",
                "近战爆发 · 高防御",
                "手持燃烧巨剑的黑金重甲战士。",
                50,
                32856,
                12580,
                1280,
                "#ffb33e",
                "烈火",
                "屠龙巨剑",
            )
        });

    GameSnapshot {
        map_name: "熔岩废墟".into(),
        coordinate: [98, 128],
        player_name: character.role_name,
        hp: [character.hp, character.hp],
        mp: [character.mp, character.mp],
        power: character.power,
        quests: vec![
            ["[主线] 再战幽冥".into(), "击败幽冥教主 (0/1)".into()],
            ["[支线] 装备强化".into(), "强化任意装备至+5 (2/5)".into()],
        ],
        chat: vec![
            "[系统] Rust 服务端已接管游戏快照。".into(),
            "[世界] 风之子：有人一起打BOSS吗?".into(),
        ],
        monsters: vec![
            "血魔战士".into(),
            "血魔刀兵".into(),
            "血魔弓手".into(),
            "血牙魔兽".into(),
        ],
        world_monsters: world_monsters(),
        inventory_items: inventory_items(),
        ground_drops: ground_drops(),
        loot_table: loot_table(),
    }
}

fn inventory_items() -> Vec<InventoryItem> {
    vec![
        InventoryItem {
            id: -101,
            name: "回城卷".into(),
            rarity: "normal".into(),
            icon: "卷".into(),
            source: "supply".into(),
            image: None,
        },
        InventoryItem {
            id: -102,
            name: "强效太阳水".into(),
            rarity: "rare".into(),
            icon: "水".into(),
            source: "supply".into(),
            image: None,
        },
        InventoryItem {
            id: -103,
            name: "随机传送石".into(),
            rarity: "rare".into(),
            icon: "石".into(),
            source: "supply".into(),
            image: None,
        },
    ]
}

fn ground_drops() -> Vec<GroundDrop> {
    vec![
        GroundDrop {
            id: -1,
            x: 57,
            y: 56,
            name: "金币 x866".into(),
            rarity: "gold".into(),
            icon: "金".into(),
            beam: false,
            image: None,
        },
        GroundDrop {
            id: -2,
            x: 62,
            y: 58,
            name: "裁决碎片".into(),
            rarity: "epic".into(),
            icon: "裁".into(),
            beam: true,
            image: Some("/assets/mir/vendor/opengameart/equipment/mir-real-sword.png".into()),
        },
    ]
}

fn loot_table() -> Vec<LootPreview> {
    vec![
        LootPreview {
            name: "金币 x1288".into(),
            rarity: "gold".into(),
            icon: "金".into(),
            beam: false,
            image: None,
        },
        LootPreview {
            name: "祝福油".into(),
            rarity: "rare".into(),
            icon: "油".into(),
            beam: false,
            image: None,
        },
        LootPreview {
            name: "黑铁矿".into(),
            rarity: "rare".into(),
            icon: "矿".into(),
            beam: false,
            image: Some("/assets/mir/vendor/opengameart/equipment/mir-real-helm.png".into()),
        },
        LootPreview {
            name: "裁决碎片".into(),
            rarity: "epic".into(),
            icon: "裁".into(),
            beam: true,
            image: Some("/assets/mir/vendor/opengameart/equipment/mir-real-sword.png".into()),
        },
        LootPreview {
            name: "沃玛号角".into(),
            rarity: "epic".into(),
            icon: "角".into(),
            beam: true,
            image: Some("/assets/mir/vendor/opengameart/equipment/mir-real-wand.png".into()),
        },
        LootPreview {
            name: "炼狱战斧".into(),
            rarity: "legendary".into(),
            icon: "斧".into(),
            beam: true,
            image: Some("/assets/mir/vendor/opengameart/equipment/mir-real-hammer.png".into()),
        },
        LootPreview {
            name: "恶魔长袍".into(),
            rarity: "legendary".into(),
            icon: "袍".into(),
            beam: true,
            image: Some("/assets/mir/vendor/opengameart/equipment/mir-real-robe.png".into()),
        },
        LootPreview {
            name: "魔杖".into(),
            rarity: "epic".into(),
            icon: "杖".into(),
            beam: true,
            image: Some("/assets/mir/vendor/opengameart/equipment/mir-real-wand.png".into()),
        },
    ]
}

fn world_monsters() -> Vec<WorldMonster> {
    vec![
        WorldMonster {
            id: "blood-warrior-1".into(),
            name: "精英·血魔战士".into(),
            kind: "warrior".into(),
            x: 64,
            y: 34,
            hp: 9800,
            max_hp: 13680,
            level: 48,
            aggro: true,
            elite: true,
        },
        WorldMonster {
            id: "blood-beast-1".into(),
            name: "血牙魔兽".into(),
            kind: "beast".into(),
            x: 55,
            y: 45,
            hp: 3560,
            max_hp: 9800,
            level: 45,
            aggro: true,
            elite: false,
        },
        WorldMonster {
            id: "blood-archer-1".into(),
            name: "血魔弓手".into(),
            kind: "archer".into(),
            x: 68,
            y: 62,
            hp: 6200,
            max_hp: 7600,
            level: 43,
            aggro: true,
            elite: false,
        },
        WorldMonster {
            id: "blood-warrior-2".into(),
            name: "血魔战士".into(),
            kind: "warrior".into(),
            x: 43,
            y: 65,
            hp: 7200,
            max_hp: 8800,
            level: 44,
            aggro: false,
            elite: false,
        },
        WorldMonster {
            id: "blood-beast-elite".into(),
            name: "精英·血牙魔兽".into(),
            kind: "beast".into(),
            x: 78,
            y: 45,
            hp: 9300,
            max_hp: 14400,
            level: 49,
            aggro: true,
            elite: true,
        },
    ]
}

fn character(
    id: &str,
    name: &str,
    role_name: &str,
    tags: &str,
    description: &str,
    level: u32,
    power: u32,
    hp: u32,
    mp: u32,
    color: &str,
    element: &str,
    weapon: &str,
) -> CharacterClass {
    CharacterClass {
        id: id.into(),
        name: name.into(),
        role_name: role_name.into(),
        tags: tags.into(),
        description: description.into(),
        level,
        power,
        hp,
        mp,
        color: color.into(),
        element: element.into(),
        weapon: weapon.into(),
        stats: vec![
            StatValue {
                label: "攻击".into(),
                value: 82,
                max: 100,
                color: "#ef6b2d".into(),
            },
            StatValue {
                label: "防御".into(),
                value: 70,
                max: 100,
                color: "#d6a85a".into(),
            },
            StatValue {
                label: "生存".into(),
                value: 76,
                max: 100,
                color: "#7ed957".into(),
            },
            StatValue {
                label: "操作".into(),
                value: 58,
                max: 100,
                color: "#6bb9ff".into(),
            },
        ],
    }
}
