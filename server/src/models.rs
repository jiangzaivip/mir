use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ServerInfo {
    pub id: String,
    pub name: String,
    pub recommended: bool,
    pub status: ServerStatus,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum ServerStatus {
    Smooth,
    Busy,
    Maintenance,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LoginPayload {
    pub account: String,
    pub password: String,
    pub server_id: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LoginResult {
    pub ok: bool,
    pub token: Option<String>,
    pub message: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct StatValue {
    pub label: String,
    pub value: u32,
    pub max: u32,
    pub color: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CharacterClass {
    pub id: String,
    pub name: String,
    pub role_name: String,
    pub tags: String,
    pub description: String,
    pub level: u32,
    pub power: u32,
    pub hp: u32,
    pub mp: u32,
    pub color: String,
    pub element: String,
    pub weapon: String,
    pub stats: Vec<StatValue>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct EnterGamePayload {
    pub character_id: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WorldMonster {
    pub id: String,
    pub name: String,
    pub kind: String,
    pub x: u32,
    pub y: u32,
    pub hp: u32,
    pub max_hp: u32,
    pub level: u32,
    pub aggro: bool,
    pub elite: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct InventoryItem {
    pub id: i32,
    pub name: String,
    pub rarity: String,
    pub icon: String,
    pub source: String,
    pub image: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GroundDrop {
    pub id: i32,
    pub x: u32,
    pub y: u32,
    pub name: String,
    pub rarity: String,
    pub icon: String,
    pub beam: bool,
    pub image: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LootPreview {
    pub name: String,
    pub rarity: String,
    pub icon: String,
    pub beam: bool,
    pub image: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GameSnapshot {
    pub map_name: String,
    pub coordinate: [u32; 2],
    pub player_name: String,
    pub hp: [u32; 2],
    pub mp: [u32; 2],
    pub power: u32,
    pub quests: Vec<[String; 2]>,
    pub chat: Vec<String>,
    pub monsters: Vec<String>,
    pub world_monsters: Vec<WorldMonster>,
    pub inventory_items: Vec<InventoryItem>,
    pub ground_drops: Vec<GroundDrop>,
    pub loot_table: Vec<LootPreview>,
}
