import * as yup from 'yup'

const valorMonetario = yup
  .number()
  .typeError('Informe um valor numérico válido')
  .positive('O valor deve ser maior que zero')
  .required('O valor é obrigatório')

const nomeObrigatorio = yup.string().trim().required('O nome é obrigatório')

const idObrigatorio = (mensagem: string) => yup.string().required(mensagem)

export const recebimentoSchema = yup.object({
  nome: nomeObrigatorio,
  tipoEntradaId: idObrigatorio('Selecione um tipo de entrada'),
  valor: valorMonetario,
})

export const gastoGeralSchema = yup.object({
  nome: nomeObrigatorio,
  tipoGastoId: idObrigatorio('Selecione um tipo de gasto'),
  valor: valorMonetario,
})

export const gastoFixoSchema = yup.object({
  nome: nomeObrigatorio,
  tipoGastoId: idObrigatorio('Selecione um tipo de gasto'),
  valor: valorMonetario,
})

export const cartaoSchema = yup.object({
  nome: nomeObrigatorio,
  tipoGastoId: idObrigatorio('Selecione um tipo de gasto'),
  valorParcela: valorMonetario,
  qtdParcelas: yup
    .number()
    .typeError('Informe uma quantidade válida')
    .integer('A quantidade de parcelas deve ser um número inteiro')
    .min(1, 'A quantidade de parcelas deve ser pelo menos 1')
    .required('A quantidade de parcelas é obrigatória'),
  mesInicio: yup.number().min(1).max(12).required(),
  anoInicio: yup
    .number()
    .typeError('Informe um ano válido')
    .min(2020, 'Ano inválido')
    .max(2099, 'Ano inválido')
    .required('O ano é obrigatório'),
})

export const tipoSchema = yup.object({
  nome: nomeObrigatorio,
  cor: yup
    .string()
    .matches(/^#[0-9a-fA-F]{6}$/, 'Cor inválida')
    .required('A cor é obrigatória'),
})

export const valorNaoNegativoSchema = yup
  .number()
  .typeError('Informe um valor numérico válido')
  .min(0, 'O valor não pode ser negativo')
  .required()

export const loginSchema = yup.object({
  email: yup.string().trim().email('Informe um e-mail válido').required('O e-mail é obrigatório'),
  senha: yup.string().required('A senha é obrigatória'),
})

export const trocarSenhaSchema = yup.object({
  novaSenha: yup.string().min(6, 'A senha deve ter pelo menos 6 caracteres').required('A nova senha é obrigatória'),
  confirmarSenha: yup
    .string()
    .oneOf([yup.ref('novaSenha')], 'As senhas não coincidem')
    .required('Confirme a nova senha'),
})
