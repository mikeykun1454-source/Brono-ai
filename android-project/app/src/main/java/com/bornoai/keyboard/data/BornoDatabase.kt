package com.bornoai.keyboard.data

import android.content.Context
import androidx.room.Dao
import androidx.room.Database
import androidx.room.Entity
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.PrimaryKey
import androidx.room.Query
import androidx.room.Room
import androidx.room.RoomDatabase

@Entity(tableName = "dictionary_entries")
data class DictionaryEntry(
    @PrimaryKey val trigger: String,
    val word: String,
    val addedAt: Long = System.currentTimeMillis()
)

@Entity(tableName = "learned_preferences")
data class LearnedPreference(
    @PrimaryKey val token: String,
    val preferredWord: String,
    val count: Int = 1,
    val updatedAt: Long = System.currentTimeMillis()
)

@Entity(tableName = "shortcuts")
data class ShortcutEntity(
    @PrimaryKey val trigger: String,
    val expansion: String
)

@Entity(tableName = "clipboard_items")
data class ClipboardItem(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val text: String,
    val pinned: Boolean = false,
    val createdAt: Long = System.currentTimeMillis()
)

@Dao
interface BornoDao {
    @Query("SELECT * FROM dictionary_entries ORDER BY addedAt DESC")
    suspend fun getAllDictionary(): List<DictionaryEntry>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertDictionary(entry: DictionaryEntry)

    @Query("DELETE FROM dictionary_entries")
    suspend fun clearDictionary()

    @Query("SELECT * FROM learned_preferences WHERE token = :token LIMIT 1")
    suspend fun getLearned(token: String): LearnedPreference?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertLearned(pref: LearnedPreference)

    @Query("DELETE FROM learned_preferences")
    suspend fun clearLearned()

    @Query("SELECT * FROM clipboard_items ORDER BY pinned DESC, createdAt DESC LIMIT 30")
    suspend fun getClipboard(): List<ClipboardItem>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertClipboard(item: ClipboardItem)

    @Query("DELETE FROM clipboard_items WHERE pinned = 0")
    suspend fun clearUnpinnedClipboard()

    @Query("SELECT * FROM shortcuts")
    suspend fun getShortcuts(): List<ShortcutEntity>
}

@Database(
    entities = [DictionaryEntry::class, LearnedPreference::class, ShortcutEntity::class, ClipboardItem::class],
    version = 1,
    exportSchema = false
)
abstract class BornoDatabase : RoomDatabase() {
    abstract fun dao(): BornoDao

    companion object {
        @Volatile
        private var INSTANCE: BornoDatabase? = null

        fun get(context: Context): BornoDatabase =
            INSTANCE ?: synchronized(this) {
                INSTANCE ?: Room.databaseBuilder(
                    context.applicationContext,
                    BornoDatabase::class.java,
                    "borno_ai.db"
                ).build().also { INSTANCE = it }
            }
    }
}
