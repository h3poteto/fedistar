import { Header, Button, Content, List } from 'rsuite'
import { BsX, BsChevronLeft, BsListUl, BsPencil, BsPlus } from 'react-icons/bs'
import { Icon } from '@rsuite/icons'
import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import generator, { Entity, MegalodonInterface } from 'megalodon'
import { invoke } from '@tauri-apps/api/core'

import { Server } from '@src/entities/server'
import { Account } from '@src/entities/account'
import { FormattedMessage, useIntl } from 'react-intl'

type Props = {
  openListMemberships: (list: Entity.List, client: MegalodonInterface) => void
  openAddList: (client: MegalodonInterface) => void
  reloadCounter: number
}

export default function ListsDetail(props: Props) {
  const { formatMessage } = useIntl()
  const router = useRouter()

  const [client, setClient] = useState<MegalodonInterface | null>(null)
  const [lists, setLists] = useState<Array<Entity.List>>([])

  useEffect(() => {
    if (!router.query.account_id || !router.query.server_id) return
    const f = async () => {
      const [account, server] = await invoke<[Account, Server]>('get_account', {
        id: parseInt(router.query.account_id.toLocaleString())
      })
      const cli = generator(server.sns, server.base_url, account.access_token, 'Fedistar')
      setClient(cli)
    }
    f()
  }, [router.query.server_id, router.query.account_id])

  useEffect(() => {
    if (!client) return
    const f = async () => {
      const res = await client.getLists()
      setLists(res.data)
    }
    f()
  }, [client, props.reloadCounter])

  const back = () => {
    router.back()
  }

  const close = () => {
    router.push({ query: {} })
  }

  return (
    <>
      <Header style={{ backgroundColor: 'var(--rs-border-secondary)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <div>
            <Button appearance="link" onClick={back}>
              <Icon as={BsChevronLeft} style={{ fontSize: '1.4em' }} />
              <FormattedMessage id="detail.back" />
            </Button>
          </div>
          <div>
            <Button appearance="link" onClick={close} title={formatMessage({ id: 'detail.close' })}>
              <Icon as={BsX} style={{ fontSize: '1.4em' }} />
            </Button>
          </div>
        </div>
      </Header>
      <Content style={{ height: '100%', backgroundColor: 'var(--rs-bg-card)' }}>
        <div>
          <List style={{ height: '100%' }}>
            {lists.map((list, index) => (
              <List.Item key={index}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div
                    style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}
                    onClick={() =>
                      router.push({ query: { list_id: list.id, server_id: router.query.server_id, account_id: router.query.account_id } })
                    }
                  >
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '0 1em' }}>
                      <Icon as={BsListUl} />
                    </div>
                    <div>
                      <div>{list.title}</div>
                    </div>
                  </div>
                  <div style={{ paddingRight: '1em', cursor: 'pointer' }}>
                    <Icon as={BsPencil} onClick={() => props.openListMemberships(list, client)} />
                  </div>
                </div>
              </List.Item>
            ))}
          </List>
          <Button appearance="default" style={{ width: '100%' }} onClick={() => props.openAddList(client)}>
            <Icon as={BsPlus} />
          </Button>
        </div>
      </Content>
    </>
  )
}
