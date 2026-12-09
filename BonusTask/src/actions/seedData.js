const now = Date.now()
const minsAgo = (m) => new Date(now - m * 60 * 1000).toISOString()

export const DEFAULT_DEMO_USER = {
  id: 'demo-user-1',
  name: 'KBTU Student',
  username: 'student',
  email: 'student@kbtu.kz',
  password: '123456',
  avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=KS&backgroundColor=2aabee'
}

export function createStarterChats() {
  return [
    {
      title: 'KBTU Vue 3 Group',
      username: '@kbtu_vue3',
      avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=KV&backgroundColor=3b82f6',
      type: 'group',
      isOnline: true,
      isPinned: true,
      isMuted: false,
      unreadCount: 2,
      lastMessage: 'Не забудьте запушить Bonus Task в GitHub до дедлайна!',
      lastMessageAt: minsAgo(4),
      messages: [
        {
          id: 'm-101',
          text: 'Всем привет! Кто уже подключил MockAPI.io к Telegram-клону?',
          senderName: 'Данияр',
          isOutgoing: false,
          createdAt: minsAgo(28),
          status: 'read'
        },
        {
          id: 'm-102',
          text: 'Привет! Да, я вынес всё в actions/ и Pinia store, работает отлично 👍',
          senderName: 'You',
          isOutgoing: true,
          createdAt: minsAgo(15),
          status: 'read'
        },
        {
          id: 'm-103',
          text: 'Не забудьте запушить Bonus Task в GitHub до дедлайна!',
          senderName: 'Айгерим',
          isOutgoing: false,
          createdAt: minsAgo(4),
          status: 'read'
        }
      ]
    },
    {
      title: 'Алихан Сериков',
      username: '@alikhan_dev',
      avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=AS&backgroundColor=10b981',
      type: 'direct',
      isOnline: true,
      isPinned: true,
      isMuted: false,
      unreadCount: 1,
      lastMessage: 'Отправь сообщение сюда — я отвечу через пару секунд 🙂',
      lastMessageAt: minsAgo(12),
      messages: [
        {
          id: 'm-201',
          text: 'Салем! Как продвигается проект на Vue 3 + Ant Design Vue?',
          senderName: 'Алихан Сериков',
          isOutgoing: false,
          createdAt: minsAgo(45),
          status: 'read'
        },
        {
          id: 'm-202',
          text: 'Почти готово: сделал список чатов, поиск, фильтры и авторизацию с токеном.',
          senderName: 'You',
          isOutgoing: true,
          createdAt: minsAgo(20),
          status: 'read'
        },
        {
          id: 'm-203',
          text: 'Отправь сообщение сюда — я отвечу через пару секунд 🙂',
          senderName: 'Алихан Сериков',
          isOutgoing: false,
          createdAt: minsAgo(12),
          status: 'read'
        }
      ]
    },
    {
      title: 'Мадина Ахметова',
      username: '@madina_ui',
      avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=MA&backgroundColor=8b5cf6',
      type: 'direct',
      isOnline: false,
      isPinned: false,
      isMuted: false,
      unreadCount: 0,
      lastMessage: 'Отлично, тогда созвонимся после пары в 16:00',
      lastMessageAt: minsAgo(95),
      messages: [
        {
          id: 'm-301',
          text: 'Скинешь потом ссылку на репозиторий?',
          senderName: 'Мадина Ахметова',
          isOutgoing: false,
          createdAt: minsAgo(120),
          status: 'read'
        },
        {
          id: 'm-302',
          text: 'Конечно, сразу как проверю сборку!',
          senderName: 'You',
          isOutgoing: true,
          createdAt: minsAgo(105),
          status: 'read'
        },
        {
          id: 'm-303',
          text: 'Отлично, тогда созвонимся после пары в 16:00',
          senderName: 'Мадина Ахметова',
          isOutgoing: false,
          createdAt: minsAgo(95),
          status: 'read'
        }
      ]
    },
    {
      title: 'Saved Messages',
      username: '@saved',
      avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=SM&backgroundColor=0ea5e9',
      type: 'direct',
      isOnline: true,
      isPinned: false,
      isMuted: true,
      unreadCount: 0,
      lastMessage: 'MockAPI resources: users, chats',
      lastMessageAt: minsAgo(240),
      messages: [
        {
          id: 'm-401',
          text: 'Чек-лист: Pinia store, Vue Router, Composables, Ant Design Vue, MockAPI auth.',
          senderName: 'You',
          isOutgoing: true,
          createdAt: minsAgo(260),
          status: 'read'
        },
        {
          id: 'm-402',
          text: 'MockAPI resources: users, chats',
          senderName: 'You',
          isOutgoing: true,
          createdAt: minsAgo(240),
          status: 'read'
        }
      ]
    },
    {
      title: 'Vue & Frontend News',
      username: '@vue_news_kz',
      avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=VN&backgroundColor=f59e0b',
      type: 'channel',
      isOnline: false,
      isPinned: false,
      isMuted: true,
      unreadCount: 3,
      lastMessage: 'Vue 3.5 + Pinia + Ant Design Vue: лучшие практики для SPA',
      lastMessageAt: minsAgo(480),
      messages: [
        {
          id: 'm-501',
          text: 'Vue 3.5 + Pinia + Ant Design Vue: лучшие практики для SPA',
          senderName: 'Vue & Frontend News',
          isOutgoing: false,
          createdAt: minsAgo(480),
          status: 'read'
        }
      ]
    }
  ]
}

export const AUTO_REPLY_BANK = [
  'Принято! Сообщение пришло мгновенно 🚀',
  'Супер, выглядит прямо как настоящий Telegram Web!',
  'Отличная работа! Pinia + MockAPI отлично синхронизируются.',
  'Понял тебя, сейчас проверю и отпишусь 👍',
  'Класс! Попробуй ещё поиск или фильтрацию чатов слева.',
  'Договорились! Если что — пиши сюда.'
]
