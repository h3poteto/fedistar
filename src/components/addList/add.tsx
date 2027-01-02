import { MegalodonInterface } from 'megalodon'
import { useEffect, useRef, useState } from 'react'
import { FormattedMessage } from 'react-intl'
import { Button, Form, Modal, Schema } from 'rsuite'

type Props = {
  opened: boolean
  client: MegalodonInterface
  close: () => void
}

type FormValue = {
  name: string
}

const model = Schema.Model({
  name: Schema.Types.StringType().isRequired('This field is required')
})

export default function AddList(props: Props) {
  const [loading, setLoading] = useState(false)
  const [formValue, setFormValue] = useState<FormValue>({
    name: ''
  })
  const formRef = useRef<any>(null)

  useEffect(() => {
    setFormValue({ name: '' })
  }, [props.opened, props.client])

  const handleSubmit = async () => {
    if (formRef === undefined || formRef.current === undefined) {
      return
    } else if (!formRef.current.check()) {
      return
    }
    setLoading(true)
    try {
      await props.client.createList(formValue.name)
      props.close()
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      size="xs"
      open={props.opened}
      onClose={() => {
        props.close()
      }}
    >
      <Modal.Header>
        <Modal.Title>
          <FormattedMessage id="add_list.title" />
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form model={model} onChange={setFormValue} formValue={formValue} ref={formRef}>
          <Form.Stack>
            <Form.Group>
              <Form.Label>
                <FormattedMessage id="add_list.name" />{' '}
              </Form.Label>
              <Form.Control name="name"></Form.Control>
            </Form.Group>
            <Form.Group>
              <Button appearance="primary" type="submit" loading={loading} onClick={handleSubmit}>
                <FormattedMessage id="add_list.create" />
              </Button>
            </Form.Group>
          </Form.Stack>
        </Form>
      </Modal.Body>
    </Modal>
  )
}
