require('dotenv').config();
const bcrypt = require('bcrypt');
const { sequelize, User, Genre, Game, Journal } = require('../models');

const SALT_ROUNDS = 10;

async function runSeeder() {
  try {
    await sequelize.authenticate();
    console.log('Terhubung ke Supabase PostgreSQL.');

    await sequelize.sync({ alter: false });
    console.log('Sinkronisasi 5 tabel berhasil.');

    const adminPasswordHash = await bcrypt.hash('admin123', SALT_ROUNDS);
    const gamerPasswordHash = await bcrypt.hash('password123', SALT_ROUNDS);

    const [admin] = await User.findOrCreate({
      where: { email: 'admin@gamevault.com' },
      defaults: {
        full_name: 'Administrator GameVault',
        username: 'admin',
        email: 'admin@gamevault.com',
        password_hash: adminPasswordHash,
        role: 'ADMIN',
      },
    });

    const [gamer] = await User.findOrCreate({
      where: { email: 'shendy@gamevault.com' },
      defaults: {
        full_name: 'Keisha Shendy Fadhillah Arrafli',
        username: 'shendy',
        email: 'shendy@gamevault.com',
        password_hash: gamerPasswordHash,
        role: 'GAMER',
      },
    });

    const genreList = [
      {
        name: 'Action RPG',
        description:
          'Permainan aksi dengan elemen pengembangan karakter dan cerita.',
      },
      {
        name: 'MOBA',
        description: 'Multiplayer Online Battle Arena berbasis tim kompetitif.',
      },
      {
        name: 'Adventure',
        description: 'Eksplorasi dunia, teka-teki, dan narasi interaktif.',
      },
      {
        name: 'FPS',
        description: 'First-Person Shooter dengan perspektif orang pertama.',
      },
    ];

    const genreMap = {};
    for (const item of genreList) {
      const [genre] = await Genre.findOrCreate({
        where: { name: item.name },
        defaults: item,
      });
      genreMap[item.name] = genre;
    }

    const gameList = [
      {
        genre_id: genreMap['Action RPG'].id,
        title: 'Elden Ring',
        platform: 'PC',
        release_year: 2022,
        developer: 'FromSoftware',
        synopsis:
          'Action RPG open-world di Lands Between karya Hidetaka Miyazaki.',
      },
      {
        genre_id: genreMap['MOBA'].id,
        title: 'Mobile Legends: Bang Bang',
        platform: 'Android',
        release_year: 2016,
        developer: 'Moonton',
        synopsis:
          'Pertarungan 5v5 MOBA mobile dengan beragam hero dan strategi lane.',
      },
      {
        genre_id: genreMap['Adventure'].id,
        title: 'The Legend of Zelda: Tears of the Kingdom',
        platform: 'Nintendo Switch',
        release_year: 2023,
        developer: 'Nintendo',
        synopsis: 'Petualangan Link menjelajahi langit dan daratan Hyrule.',
      },
    ];

    const createdGames = [];
    for (const item of gameList) {
      const [game] = await Game.findOrCreate({
        where: { title: item.title, platform: item.platform },
        defaults: item,
      });
      createdGames.push(game);
    }

    await Journal.findOrCreate({
      where: {
        user_id: gamer.id,
        game_id: createdGames[0].id,
        entry_title: 'Eksplorasi Awal Limgrave',
      },
      defaults: {
        user_id: gamer.id,
        game_id: createdGames[0].id,
        entry_title: 'Eksplorasi Awal Limgrave',
        review_content:
          'Pertarungan bos sangat menantang, desain dunia terbuka terasa luas dan memuaskan.',
        rating: 5,
        play_status: 'PLAYING',
        play_hours: 18.5,
        played_date: '2026-12-20',
      },
    });

    console.log(
      `Seeding selesai! Admin ID: ${admin.id}, Gamer ID: ${gamer.id}.`
    );
    process.exit(0);
  } catch (error) {
    console.error('Seeding gagal:', error);
    process.exit(1);
  }
}

runSeeder();