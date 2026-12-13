-- CreateTable
CREATE TABLE "streamers" (
    "id" SERIAL NOT NULL,
    "steamAccountId" BIGINT NOT NULL,
    "displayName" TEXT,
    "twitch_id" TEXT,
    "youtube_channel_id" VARCHAR(100),
    "kick_username" VARCHAR(100),
    "trovoUsername" VARCHAR(100),
    "facebook_page_id" VARCHAR(100),
    "tiktokUsername" VARCHAR(100),
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "streamers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "matches" (
    "id" SERIAL NOT NULL,
    "match_id" BIGINT NOT NULL,
    "start_time" TIMESTAMP(3) NOT NULL,
    "duration_seconds" INTEGER,
    "game_mode" INTEGER,
    "radiant_win" BOOLEAN,
    "avg_rank" INTEGER,
    "processed" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "matches_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "match_players" (
    "match_id" BIGINT NOT NULL,
    "steam_account_id" BIGINT NOT NULL,
    "hero_id" INTEGER,
    "player_slot" INTEGER,
    "is_radiant" BOOLEAN,

    CONSTRAINT "match_players_pkey" PRIMARY KEY ("match_id","steam_account_id")
);

-- CreateTable
CREATE TABLE "events" (
    "id" SERIAL NOT NULL,
    "match_id" BIGINT NOT NULL,
    "event_type" VARCHAR(50) NOT NULL,
    "game_time_sec" INTEGER NOT NULL,
    "player_steam_id" BIGINT NOT NULL,
    "victim_steam_id" BIGINT,
    "hero_id" INTEGER,
    "context_json" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "clips" (
    "id" SERIAL NOT NULL,
    "event_id" INTEGER NOT NULL,
    "streamer_id" INTEGER NOT NULL,
    "platform" VARCHAR(20) NOT NULL,
    "clip_url" TEXT NOT NULL,
    "embed_url" TEXT,
    "thumbnail_url" TEXT,
    "duration_sec" INTEGER,
    "clip_title" VARCHAR(500),
    "platform_clip_id" VARCHAR(200),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "clips_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "steam_account_id" BIGINT NOT NULL,
    "displayName" VARCHAR(255),
    "notification_prefs" JSONB DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "push_subscriptions" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "endpoint" TEXT NOT NULL,
    "p256dh" TEXT NOT NULL,
    "auth" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "push_subscriptions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "streamers_steamAccountId_key" ON "streamers"("steamAccountId");

-- CreateIndex
CREATE UNIQUE INDEX "matches_match_id_key" ON "matches"("match_id");

-- CreateIndex
CREATE INDEX "matches_processed_idx" ON "matches"("processed");

-- CreateIndex
CREATE INDEX "match_players_steam_account_id_idx" ON "match_players"("steam_account_id");

-- CreateIndex
CREATE INDEX "events_match_id_idx" ON "events"("match_id");

-- CreateIndex
CREATE INDEX "events_player_steam_id_idx" ON "events"("player_steam_id");

-- CreateIndex
CREATE INDEX "events_event_type_idx" ON "events"("event_type");

-- CreateIndex
CREATE INDEX "clips_event_id_idx" ON "clips"("event_id");

-- CreateIndex
CREATE INDEX "clips_streamer_id_idx" ON "clips"("streamer_id");

-- CreateIndex
CREATE INDEX "clips_platform_idx" ON "clips"("platform");

-- CreateIndex
CREATE UNIQUE INDEX "users_steam_account_id_key" ON "users"("steam_account_id");

-- CreateIndex
CREATE UNIQUE INDEX "push_subscriptions_endpoint_key" ON "push_subscriptions"("endpoint");

-- AddForeignKey
ALTER TABLE "match_players" ADD CONSTRAINT "match_players_match_id_fkey" FOREIGN KEY ("match_id") REFERENCES "matches"("match_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "events" ADD CONSTRAINT "events_match_id_fkey" FOREIGN KEY ("match_id") REFERENCES "matches"("match_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "clips" ADD CONSTRAINT "clips_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "clips" ADD CONSTRAINT "clips_streamer_id_fkey" FOREIGN KEY ("streamer_id") REFERENCES "streamers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "push_subscriptions" ADD CONSTRAINT "push_subscriptions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

