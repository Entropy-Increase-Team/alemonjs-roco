import { petSchema, projectPet, skillSchema } from './schemas';
import { Expose, ExposeError } from 'alemonjs';
import { query, emptyInput, keywordInput, object, text, uid, dataQuery, record, array, booleanSchema, numberSchema, stringSchema } from './shared';
import { queryActions } from './queries';
import { writeActions, requireMaster } from './writes';
import { accountActions } from './accounts';
import { subscriptionActions } from './subscriptions';
import { petCandidates, searchSkill } from '../model/api';
import { guide } from '../model/guide';
import { manage } from '../model/materials';
import { getRocomAccounts, buildRocomAccountsText } from '../model/rocomAccount';
import { getRocomProfile, buildRocomProfileText } from '../model/rocomQuery';
import { getRocomHome, buildRocomHomeText, getRocomRecord, buildRocomRecordText } from '../model/rocomExtraQuery';

const capabilityCard = { displayName: '洛克王国', entryCommand: '/洛克帮助' };

export const rocoExpose = Expose.create().provide({
  name: 'roco',
  ...capabilityCard,
  version: '2.0.0',
  description: '洛克王国资料查询、账号管理、交换及订阅操作；身份来自当前消息，管理接口校验机器人管理员。',
  actions: {
    ...queryActions,
    ...writeActions,
    ...accountActions,
    ...subscriptionActions,
    get_help: query('查询洛克帮助与指令说明', emptyInput, async () => (await guide('完整')).text),
    get_material_status: query('主人查看洛克图鉴素材包状态', emptyInput, async () => {
      requireMaster();

      return [await manage('', '精灵'), await manage('', '高清')].join('\n');
    }),
    get_accounts: query('查询当前消息用户的洛克角色列表', emptyInput, async (_input, user) => {
      const result = await getRocomAccounts(user);

      return buildRocomAccountsText(result.accounts, result.bindingsTotal);
    }),
    get_profile: query('查询当前消息用户已登录角色的档案', emptyInput, async (_input, user) => buildRocomProfileText(await getRocomProfile(user))),
    get_home: query<{ uid?: string }>('查询家园，省略 UID 时使用当前绑定角色', object({ uid: text }), async (input, user) =>
      buildRocomHomeText(await getRocomHome(user, input.uid ? uid(input.uid) : ''))
    ),
    get_record: query<{ page?: number }>(
      '分页查询当前消息用户的大赛战绩',
      {
        type: 'object',
        properties: { page: { type: 'integer', minimum: 1, maximum: 100 } },
        additionalProperties: false
      },
      async (input, user) => buildRocomRecordText(await getRocomRecord(user, String(input.page ?? 1)))
    ),
    find_pet: dataQuery(
      '按名称查询本地精灵图鉴，可追加 第2页',
      { ...keywordInput, required: ['keyword'] },
      record({ found: booleanSchema, total: numberSchema, page: numberSchema, pets: array(petSchema) }),
      (input: { keyword: string }) => {
        const keyword = input.keyword.trim();

        if (!keyword) {
          throw new ExposeError('INVALID_INPUT', '精灵名称不能为空');
        }
        const page = Number(keyword.match(/\s+第(\d+)页$/)?.[1] ?? 1);
        const pets = petCandidates(keyword.replace(/\s+第\d+页$/, ''));

        if (page < 1 || page > Math.max(1, Math.ceil(pets.length / 10))) throw new ExposeError('INVALID_INPUT', '候选页码超出范围');

        return { found: pets.length === 1, total: pets.length, page, pets: pets.slice((page - 1) * 10, page * 10).map(projectPet) };
      }
    ),
    find_skill: dataQuery(
      '按名称查询本地技能及学习精灵，最多返回 50 项',
      { ...keywordInput, required: ['keyword'] },
      record({ total: numberSchema, matches: array(record({ petName: stringSchema, skill: skillSchema })) }),
      (input: { keyword: string }) => {
        const keyword = input.keyword.trim();

        if (!keyword) {
          throw new ExposeError('INVALID_INPUT', '技能名称不能为空');
        }

        const matches = searchSkill(keyword);

        return { total: matches.length, matches: matches.slice(0, 50).map(({ pet, skill }) => ({ petName: pet.name, skill })) };
      }
    )
  }
});
